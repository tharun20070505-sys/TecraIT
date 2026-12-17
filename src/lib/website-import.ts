import mongoose from "mongoose";

const imports = () => mongoose.connection.collection("websiteImports");
const key = { name: "public-roster-events-gallery-v1" };

export async function websiteImported() {
  return Boolean(await imports().findOne(key));
}

export async function markWebsiteImported() {
  await imports().updateOne(key, { $setOnInsert: { completedAt: new Date() } }, { upsert: true });
}
