// Offline manifest by default. Provision only newly introduced collections.
import mongoose from "mongoose";
const indexes = {
  students: [
    { name: "unique_roll", key: { roll: 1 }, unique: true },
    { name: "unique_email", key: { email: 1 }, unique: true },
    ...["session", "portal", "ticket"].map((k) => ({
      name: k,
      key: { [k]: 1 },
      unique: true,
      sparse: true,
    })),
    { name: "verification_queue", key: { verified: 1, createdAt: 1 } },
  ],
  student_limits: [
    { name: "expire", key: { expires: 1 }, expireAfterSeconds: 0 },
  ],
  club_activities: [{ name: "club_feed", key: { clubId: 1, kind: 1, at: -1 } }],
  club_memberships: [
    {
      name: "certificate_id",
      key: { "certificate.id": 1 },
      sparse: true,
      unique: true,
    },
    { name: "mentor_group", key: { clubId: 1, mentor: 1, status: 1 } },
    {
      name: "unique_membership",
      key: { studentId: 1, clubId: 1 },
      unique: true,
    },
    { name: "review_queue", key: { status: 1, clubId: 1, createdAt: 1 } },
  ],
};
if (process.argv.includes("--check")) {
  // This read-only check runs before an enabled Vercel build.
  if (
    process.env.VERCEL === "1" &&
    process.env.STUDENT_PORTAL_ENABLED === "true"
  ) {
    if (
      !process.env.MONGODB_URI ||
      !process.env.STUDENT_EMAIL_DOMAIN ||
      !process.env.AUTH_SECRET
    )
      throw Error("Missing student configuration");
    let conn;
    try {
      conn = mongoose.createConnection(process.env.MONGODB_URI.trim(), {
        dbName: "tecra_it",
        maxPoolSize: 1,
        autoCreate: false,
        autoIndex: false,
        serverSelectionTimeoutMS: 8000,
      });
      await conn.asPromise();
      for (const [name, expected] of Object.entries(indexes)) {
        const actual = await conn.db.collection(name).listIndexes().toArray();
        for (const spec of expected) {
          const found = actual.find((i) => i.name === spec.name);
          if (
            !found ||
            JSON.stringify(found.key) !== JSON.stringify(spec.key) ||
            Boolean(found.unique) !== Boolean(spec.unique) ||
            Boolean(found.sparse) !== Boolean(spec.sparse) ||
            found.expireAfterSeconds !== spec.expireAfterSeconds
          )
            throw Error("Index mismatch");
        }
      }
      console.log("Verified student database and required index options");
    } catch {
      throw Error(
        "Student database preflight failed. Check Atlas connectivity and index definitions.",
      );
    } finally {
      await conn?.close();
    }
  }
} else if (!process.argv.includes("--apply"))
  console.log(JSON.stringify(indexes, null, 2));
else {
  if (
    !process.env.MONGODB_URI ||
    !process.env.VERIFIED_BACKUP_ID ||
    !process.env.EXPECTED_ATLAS_HOST ||
    new URL(process.env.MONGODB_URI).hostname !==
      process.env.EXPECTED_ATLAS_HOST
  )
    throw Error("Verify backup and existing cluster first");
  const conn = await mongoose
    .createConnection(process.env.MONGODB_URI, {
      dbName: "tecra_it",
      maxPoolSize: 1,
      autoIndex: false,
      autoCreate: false,
    })
    .asPromise();
  try {
    const db = conn.db;
    const names = (
      await db.listCollections({}, { nameOnly: true }).toArray()
    ).map((c) => c.name);
    if (
      !["learning_progress", "clubmembers", "clubs"].every((n) =>
        names.includes(n),
      ) ||
      Object.keys(indexes).some((n) => names.includes(n))
    )
      throw Error("Unexpected schema. Stop and inspect manually.");
    for (const [name, spec] of Object.entries(indexes)) {
      await db.createCollection(name);
      await db.collection(name).createIndexes(spec);
    }
  } finally {
    await conn.close();
  }
}
