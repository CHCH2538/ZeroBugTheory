import { InputForm } from "@/components/pipeline/input-form";
import { TextSize } from "@/components/pipeline/text-size";

export default function Home() {
  return (
    <>
      <header className="app-header">
        <h1 className="t-h2 font-semibold text-accent-ink">ที่เดียว</h1>
        <TextSize />
      </header>
      <main className="page">
        <InputForm
          footer={
            <>
              <p>
                ระบบนี้ช่วยวางแผนเท่านั้น ไม่ใช่เว็บไซต์ของหน่วยงานรัฐ และไม่ใช่ช่องทางรับแจ้งความ · ฉุกเฉินโทร{" "}
                <a className="link font-semibold" href="tel:191">
                  191
                </a>
              </p>
              <p className="text-muted">
                ข้อมูลรวบรวมจากแหล่งข้อมูลรอง ไม่ใช่ประกาศทางการโดยตรง ก่อนเดินทางควรโทรหรือเปิดลิงก์ต้นทางเพื่อยืนยันอีกครั้ง
              </p>
            </>
          }
        />
      </main>
    </>
  );
}
