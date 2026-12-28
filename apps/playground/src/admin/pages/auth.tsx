import { useState, type FormEvent, type ReactNode } from "react";
import { KouBrandMark, KouButton, KouCheckbox, KouField, KouInput } from "@kou-ui/react";
import { openDemo } from "../shared.js";

function AuthFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="kou-shell min-h-dvh grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12" style={{ backgroundColor: "var(--sh-bg)", color: "var(--sh-fg)" }}>
        <span className="flex items-center gap-3 text-lg font-semibold"><KouBrandMark size={26} />kou_UI</span>
        <p className="text-5xl font-semibold leading-tight tracking-tight">给严肃工作<br />用的界面。</p>
        <span className="text-[13px]">示例页面，不会保存或发送你输入的内容</span>
      </div>
      <main className="flex items-center justify-center p-6" style={{ backgroundColor: "var(--vp-bg)", color: "var(--ink-1)" }}>
        <div className="w-full max-w-sm">
          <h1 className="pb-8 text-2xl font-semibold">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

const LINK = "kou-hit underline underline-offset-4 cursor-pointer";

export function LoginPage() {
  const [name, setName] = useState("demo");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (name.trim() && password) openDemo("welcome");
  };
  return (
    <AuthFrame title="登录">
      <form className="space-y-5" onSubmit={submit}>
        <KouField label="账号" error={tried && !name.trim() ? "请输入账号" : undefined}><KouInput autoComplete="off" value={name} aria-invalid={tried && !name.trim()} onChange={(e) => setName(e.target.value)} /></KouField>
        <KouField label="密码" hint="示例，随便输入即可" error={tried && !password ? "请输入密码" : undefined}><KouInput type="password" autoComplete="off" value={password} aria-invalid={tried && !password} onChange={(e) => setPassword(e.target.value)} /></KouField>
        <KouCheckbox checked={remember} onChange={setRemember} label="记住我" />
        <KouButton type="submit" variant="primary" className="w-full !py-2">登录</KouButton>
        <p className="text-center text-[13px]">还没有账号？<button type="button" className={LINK} onClick={() => openDemo("register")}>注册</button></p>
      </form>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const errors = {
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "请输入正确的邮箱",
    password: password.length >= 8 ? undefined : "至少 8 位",
    again: again === password ? undefined : "两次输入不一致"
  };
  const strength = [password.length >= 8, /[A-Z]/.test(password) && /[a-z]/.test(password), /\d/.test(password), /[^\w\s]/.test(password)].filter(Boolean).length;
  return (
    <AuthFrame title="注册">
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); setTried(true); if (!errors.email && !errors.password && !errors.again) openDemo("result-success"); }}>
        <KouField label="邮箱" error={tried ? errors.email : undefined}><KouInput type="email" autoComplete="off" value={email} aria-invalid={tried && Boolean(errors.email)} onChange={(e) => setEmail(e.target.value)} /></KouField>
        <KouField label="密码" hint={`强度：${["无", "弱", "一般", "较强", "强"][strength]}`} error={tried ? errors.password : undefined}><KouInput type="password" autoComplete="new-password" value={password} aria-invalid={tried && Boolean(errors.password)} onChange={(e) => setPassword(e.target.value)} /></KouField>
        <KouField label="再输入一次" error={tried ? errors.again : undefined}><KouInput type="password" autoComplete="new-password" value={again} aria-invalid={tried && Boolean(errors.again)} onChange={(e) => setAgain(e.target.value)} /></KouField>
        <KouButton type="submit" variant="primary" className="w-full !py-2">注册</KouButton>
        <p className="text-center text-[13px]">已有账号？<button type="button" className={LINK} onClick={() => openDemo("login")}>登录</button></p>
      </form>
    </AuthFrame>
  );
}
