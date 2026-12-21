// Run only in a trusted server environment. Never log the URI, credentials or documents.
import mongoose from "mongoose";

const official = Boolean(process.env.TECRA_CLUBS_URI);
const uri = (process.env.TECRA_CLUBS_URI || process.env.MONGODB_URI)?.trim();
const report = { official, connected: false };
let client;
try {
  if (!uri) throw Error();
  client = new mongoose.mongo.MongoClient(uri);
  report.expectedCluster =
    client.options.srvHost === "tectrait.toblu8k.mongodb.net";
  await client.connect();
  const db = client.db("tecra_it");
  await db.command({ ping: 1 });
  report.connected = true;
  const names = new Set(
    (
      await db
        .listCollections({}, { nameOnly: true, authorizedCollections: true })
        .toArray()
    ).map((c) => c.name),
  );
  const exists = async (name, filter) =>
    names.has(name) &&
    Boolean(
      await db.collection(name).findOne(filter, { projection: { _id: 1 } }),
    );
  if (!official)
    report.existingAccounts = await exists("portal_students", {
      password: { $type: "string" },
    });
  report.clubRecords = {};
  for (const clubId of ["technexus", "aesthetic-ai-club"]) {
    report.clubRecords[clubId] = {
      club: await exists("clubs", { slug: clubId }),
      members: await exists("clubmembers", { clubId }),
      images: await exists("clubimages", { clubId }),
    };
  }
  const status = await db.command({ connectionStatus: 1 });
  const roles = status.authInfo.authenticatedUserRoles;
  report.databaseScoped =
    roles.length > 0 &&
    roles.every(
      (r) => r.db === db.databaseName && ["read", "readWrite"].includes(r.role),
    );
  report.readWrite = roles.some(
    (r) => r.db === db.databaseName && r.role === "readWrite",
  );
  const stats = await db.command({ dbStats: 1 });
  report.databaseBytes = Number(stats.dataSize) + Number(stats.indexSize);
  const valid = official
    ? report.expectedCluster &&
      !report.readWrite &&
      Object.values(report.clubRecords).every((record) => record.club)
    : report.existingAccounts && report.readWrite;
  if (!valid || !report.databaseScoped) process.exitCode = 1;
} catch {
  report.checkIncomplete = true;
  process.exitCode = 1;
} finally {
  await client?.close();
  console.log("Portal database check", JSON.stringify(report));
  if (process.argv.includes("--report-only")) process.exitCode = 0;
}
