import { createClient } from "@supabase/supabase-js";
import { get, set, del, update } from "idb-keyval";
import { initial, type Data } from "./workspace";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client = url && key ? createClient(url, key) : null;
export const personal = (id: string) => id !== "demo" && id !== "local";
export const dbKey = (id: string) => "examradar:v2:" + id;
export async function load(
  id: string,
): Promise<{ data: Data; version: number }> {
  if (!personal(id))
    return (
      (await get(dbKey(id))) ?? { data: initial(id === "demo"), version: 0 }
    );
  const { data, error } = await client!
    .from("workspaces")
    .select("data,version")
    .eq("owner", id)
    .maybeSingle();
  if (error) throw error;
  return data ?? { data: initial(), version: 0 };
}
export async function save(id: string, data: Data, version: number) {
  const payload = { data, version: version + 1 };
  if (!personal(id)) {
    await update(dbKey(id), (old) => {
      if ((old?.version ?? 0) !== version)
        throw Error("Workspace changed in another tab. Reload before editing.");
      return payload;
    });
    return;
  }
  const table = client!.from("workspaces");
  const result = await (
    version
      ? table.update(payload).eq("owner", id).eq("version", version)
      : table.insert({ ...payload, owner: id })
  )
    .select("version")
    .single();
  if (result.error)
    throw Error(
      "Cloud save failed. Check your connection or reload if another tab edited this workspace.",
    );
}
export async function original(
  id: string,
  path: string,
  action: "read" | "remove" | File,
) {
  if (!path.startsWith(id + "/")) throw Error("Invalid document path");
  if (!personal(id)) {
    if (action === "remove") return del(path);
    if (action === "read") {
      const saved = await get<Blob | { bytes: ArrayBuffer; type: string }>(
        path,
      );
      if (!saved || saved instanceof Blob) return saved;
      return new Blob([saved.bytes], { type: saved.type });
    }
    // Some WebKit storage contexts reject File objects in IndexedDB.
    return set(path, { bytes: await action.arrayBuffer(), type: action.type });
  }
  const bucket = client!.storage.from("papers");
  if (action === "read") {
    const { data, error } = await bucket.download(path);
    if (error) throw error;
    return data;
  }
  const { error } = await (action === "remove"
    ? bucket.remove([path])
    : bucket.upload(path, action));
  if (error) throw error;
}
