import { useState, useCallback } from 'react';

export const useClipboard = (timeoutMs = 2500) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = useCallback(
    (text: string, key = 'default') => {
      if (!text) return;
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, timeoutMs);
    },
    [timeoutMs]
  );

  const isCopied = useCallback(
    (key = 'default') => copiedKey === key,
    [copiedKey]
  );

  return {
    copy,
    isCopied,
    copiedKey,
  };
};

export default useClipboard;
