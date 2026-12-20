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
if (!process.argv.includes("--apply"))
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
