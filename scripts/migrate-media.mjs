import { put, head } from "@vercel/blob";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";

for (const file of await readdir("public/uploads", {recursive:true, withFileTypes:true})) {
  if (!file.isFile() || !/\.(webp|jpeg|png|jpg)$/i.test(file.name)) continue;
  const path = file.parentPath.slice("public/".length) + "/" + file.name;
  const bytes = await readFile("public/" + path);
  const url = "https://weofqoauh1e2cv4b.public.blob.vercel-storage.com/" + path;
  try {
    await head(url);
  } catch (error) {
    if (error.name !== "BlobNotFoundError" && error.constructor.name !== "BlobNotFoundError") throw error;
    const result = await put(path, bytes, {access:"public", addRandomSuffix:false, allowOverwrite:false});
    assert.equal(result.url,url);
  }
  const response = await fetch(url);
  assert.ok(response.ok && bytes.equals(Buffer.from(await response.arrayBuffer())), path);
  console.log("Verified",path);
}
