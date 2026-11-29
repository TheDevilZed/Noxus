const fs = require("fs");

function findImageURL(value, threadID, seen = new Set(), depth = 0) {
  if (!value || typeof value !== "object" || depth > 10 || seen.has(value)) {
    return null;
  }
  seen.add(value);

  if (typeof value.image_src === "string" &&
      (!value.thread_fbid || String(value.thread_fbid) === String(threadID))) {
    return value.image_src;
  }

  if (value.image && typeof value.image === "object" && typeof value.image.uri === "string") {
    return value.image.uri;
  }

  if (typeof value.image_uri === "string") {
    return value.image_uri;
  }

  if (value.message_thread && typeof value.message_thread === "object") {
    const thread = value.message_thread;
    const threadKey = thread.thread_key || {};
    const foundThreadID = String(threadKey.thread_fbid || threadKey.other_user_id || "");
    const imageURL = thread.image && thread.image.uri;
    if (imageURL && (!foundThreadID || foundThreadID === String(threadID))) {
      return String(imageURL);
    }
  }

  for (const child of Object.values(value)) {
    const result = findImageURL(child, threadID, seen, depth + 1);
    if (result) return result;
  }
  return null;
}

async function readGroupImage(api, threadID) {
  if (!api) throw new Error("جلسة فيسبوك غير جاهزة");

  try {
    const info = await api.getThreadInfo(String(threadID));
    if (info && info.imageSrc) return info.imageSrc;
    if (info && info.image && info.image.uri) return info.image.uri;
  } catch (_) {}

  return null;
}

async function changeGroupImage(api, imagePath, threadID) {
  if (!api) throw new Error("جلسة فيسبوك غير جاهزة");
  if (!fs.existsSync(imagePath)) throw new Error("ملف الصورة المحفوظة غير موجود");

  await api.changeGroupImage(fs.createReadStream(imagePath), String(threadID));
}

module.exports = { changeGroupImage, readGroupImage };
