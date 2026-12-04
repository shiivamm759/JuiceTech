/**
 * Parses stored admin_reply (either a JSON array of history entries or a legacy plain string)
 * into a chronological array of { reply, status, timestamp }.
 */
export const parseReplyHistory = (adminReply, repliedAt) => {
  if (!adminReply || typeof adminReply !== 'string') return [];
  const trimmed = adminReply.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && item.reply);
      }
    } catch {
      // Fall back to plain string
    }
  }

  return [
    {
      reply: trimmed,
      status: 'Replied',
      timestamp: repliedAt || null,
    },
  ];
};

/**
 * Appends a new reply entry onto existing history and serializes to JSON.
 */
export const appendReplyHistory = (existingAdminReply, existingRepliedAt, newReply, status) => {
  const history = parseReplyHistory(existingAdminReply, existingRepliedAt);
  const updated = [
    ...history,
    {
      reply: newReply.trim(),
      status: status || 'Replied',
      timestamp: new Date().toISOString(),
    },
  ];
  return JSON.stringify(updated);
};
