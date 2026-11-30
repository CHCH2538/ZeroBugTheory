import { InputForm } from "@/components/pipeline/input-form";

export default function Home() {
  return (
    <main className="page">
      <header className="grid gap-2">
        <h1 className="t-h1">Bangkok Flow ผู้ช่วยเรื่องหน่วยงานรัฐ</h1>
        <p className="t-body-lg">บอกปัญหาของคุณ แล้วเราจะบอกว่าต้องไปที่ไหนและเตรียมอะไร</p>
      </header>
      <InputForm
        footer={
          <p>
            ข้อมูลในหน้านี้รวบรวมจากแหล่งข้อมูลรอง (secondary sources) ไม่ใช่ประกาศทางการโดยตรง
            ก่อนเดินทางควรโทรหรือเปิดลิงก์ต้นทางเพื่อยืนยันอีกครั้ง
          </p>
        }
      />
    </main>
  );
}
