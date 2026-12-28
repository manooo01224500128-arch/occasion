// What recipients see. No navigation and no dashboard controls, and nothing is read from LocalStorage.
import { useMemo } from 'react';
import { LuMailWarning } from 'react-icons/lu';
import { decodeGreeting } from '../services/share';
import { Experience } from './Experience';

export default function Viewer({ payload }: { payload: string }) {
  const g = useMemo(() => { try { return decodeGreeting(payload); } catch { return null; } }, [payload]);
  if (!g) return (
    <main className="viewer-error" role="alert">
      <LuMailWarning className="text-5xl" />
      <h1 className="display text-3xl">This greeting link is not complete</h1>
      <p>It may have been cut off while being copied. Please ask the sender to send it again.</p>
      <h2 className="display text-2xl" dir="rtl" lang="ar">رابط التهنئة غير مكتمل</h2>
      <p dir="rtl" lang="ar">ربما انقطع أثناء النسخ. اطلب من المرسل إرساله مرة أخرى.</p>
    </main>
  );
  return <div className="viewer"><Experience key={payload} g={g} /></div>;
}
