function createStatsStore() {
  const users = new Set();
  let messages = 0;
  let usedCommands = 0;

  return {
    countMessage(senderID) {
      messages += 1;
      if (senderID) users.add(String(senderID));
    },
    countCommand() {
      usedCommands += 1;
    },
    snapshot() {
      return { messages, users: users.size, usedCommands };
    },
  };
}

const shared = createStatsStore();

module.exports = { createStatsStore, getSharedStats: () => shared };
