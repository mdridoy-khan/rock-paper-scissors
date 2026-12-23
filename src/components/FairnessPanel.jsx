import { useState } from "react";
import { hmacSha256 } from "../lib/fairness.js";

function Value({ label, children }) {
  return (
    <p>
      {label}: <code className="break-all select-all">{children}</code>
    </p>
  );
}

export default function FairnessPanel({ hmac, secret }) {
  const [isValid, setIsValid] = useState(null);

  const verify = async () => setIsValid((await hmacSha256(secret.key, secret.move)) === hmac);

  return (
    <section aria-label="Fairness check" className="space-y-2 text-sm text-slate-600">
      <Value label="HMAC">{hmac}</Value>
      {secret ? (
        <>
          <Value label="Computer move">{secret.move}</Value>
          <Value label="Key">{secret.key}</Value>
          <p>To check it yourself, use any HMAC-SHA256 tool: the message is the computer move, the key is plain text.</p>
          <button className="btn" onClick={verify}>Check HMAC</button>
          {isValid !== null && (
            <span role="status" className={`ml-3 font-bold ${isValid ? "text-green-700" : "text-red-700"}`}>
              {isValid ? "HMAC is correct" : "HMAC is wrong"}
            </span>
          )}
        </>
      ) : (
        <p>The computer has already made its move. The key will be shown after your move.</p>
      )}
    </section>
  );
}
