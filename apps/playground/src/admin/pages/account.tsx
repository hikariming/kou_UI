import { useState, type ReactNode } from "react";
import { Mail, MapPin, Users } from "lucide-react";
import {
  KouAvatar,
  KouButton,
  KouCard,
  KouChip,
  KouField,
  KouInput,
  KouSwitch,
  KouTabs,
  KouTextarea,
  KouTimeline,
  useKouTheme
} from "@kou-ui/react";
import { DemoPage, openDemo, USER_NAME, useNotify } from "../shared.js";

export function ProfilePage() {
  const [tab, setTab] = useState<"posts" | "activity">("posts");
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-x-10 gap-y-8 items-start">
      <KouCard>
        <div className="flex flex-col items-center text-center">
          <KouAvatar name={USER_NAME} size={96} />
          <h1 className="pt-4 text-xl font-semibold">{USER_NAME}</h1>
          <p className="text-[13px]" style={{ color: "var(--ink-2)" }}>把复杂的事情做简单</p>
        </div>
        <ul className="list-none pt-6 space-y-3 text-[13px]">
          <li className="flex items-center gap-2.5"><Users size={15} />体验设计组 · 产品设计师</li>
          <li className="flex items-center gap-2.5"><MapPin size={15} />杭州</li>
          <li className="flex items-center gap-2.5"><Mail size={15} />user1@example.com</li>
        </ul>
        <div className="pt-6 flex flex-wrap gap-2">
          {["界面设计", "交互", "设计系统", "前端", "摄影"].map((tag) => <KouChip key={tag}>{tag}</KouChip>)}
        </div>
        <div className="pt-6"><KouButton className="w-full" onClick={() => openDemo("settings")}>编辑资料</KouButton></div>
      </KouCard>
      <KouCard>
        <div><KouTabs value={tab} onChange={setTab} items={[{ value: "posts", label: "文章", count: 4 }, { value: "activity", label: "动态" }]} /></div>
        <div className="pb-5">
          {tab === "posts" ? (
            ["少用弹窗", "暗色模式的取色方法", "表格应该放多少列", "让数字更好读"].map((title, i) => (
              <article key={title} className="py-5 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="py-2" style={{ color: "var(--ink-2)" }}>从实际项目里整理出来的经验，包含正反两种做法和可以直接复用的示例。</p>
                <span className="kou-tabular" style={{ color: "var(--ink-3)" }}>2026-12-{20 - i * 3} · {260 - i * 32} 次阅读</span>
              </article>
            ))
          ) : (
            <div className="pt-5"><KouTimeline items={[{ title: "发布了“少用弹窗”", time: "2026-12-20" }, { title: "加入了项目“数据看板”", time: "2026-12-16" }, { title: "完成了 8 个任务", time: "2026-12-12" }]} /></div>
          )}
        </div>
      </KouCard>
    </div>
  );
}

function SettingRow({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="py-4 flex items-center justify-between gap-6 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
      <div><div className="font-medium">{title}</div><div style={{ color: "var(--ink-2)" }}>{text}</div></div>
      {children}
    </div>
  );
}

export function SettingsPage() {
  const notify = useNotify();
  const { mode, setMode } = useKouTheme();
  const [tab, setTab] = useState<"profile" | "security" | "notice">("profile");
  const [name, setName] = useState<string>(USER_NAME);
  const [bio, setBio] = useState("把复杂的事情做简单");
  const [flags, setFlags] = useState({ twoStep: false, mail: true, mention: true, weekly: false });
  const toggle = (key: keyof typeof flags) => (on: boolean) => setFlags((prev) => ({ ...prev, [key]: on }));

  return (
    <DemoPage title="个人设置">
      <KouCard>
        <div><KouTabs value={tab} onChange={setTab} items={[{ value: "profile", label: "基本资料" }, { value: "security", label: "安全" }, { value: "notice", label: "通知与外观" }]} /></div>
        <div className="pt-6 max-w-2xl">
          {tab === "profile" ? (
            <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); notify("资料已保存"); }}>
              <KouAvatar name={name || "?"} size={72} />
              <KouField label="姓名" required error={name.trim() ? undefined : "请填写姓名"}><KouInput value={name} aria-invalid={!name.trim()} onChange={(e) => setName(e.target.value)} /></KouField>
              <KouField label="简介"><KouTextarea value={bio} onChange={(e) => setBio(e.target.value)} /></KouField>
              <KouButton type="submit" variant="primary" disabled={!name.trim()}>保存</KouButton>
            </form>
          ) : tab === "security" ? (
            <>
              <SettingRow title="登录密码" text="上次修改：2026-09-14"><KouButton size="sm" onClick={() => notify("示例页面，没有真的修改")}>修改</KouButton></SettingRow>
              <SettingRow title="两步验证" text="登录时多验证一次"><KouSwitch label="两步验证" checked={flags.twoStep} onChange={toggle("twoStep")} /></SettingRow>
            </>
          ) : (
            <>
              <SettingRow title="暗色模式" text="整个网站一起切换"><KouSwitch label="暗色模式" checked={mode === "dark"} onChange={(on) => setMode(on ? "dark" : "light")} /></SettingRow>
              <SettingRow title="邮件通知" text="重要变更发到邮箱"><KouSwitch label="邮件通知" checked={flags.mail} onChange={toggle("mail")} /></SettingRow>
              <SettingRow title="提到我时通知" text="评论或文档里提到我"><KouSwitch label="提到我时通知" checked={flags.mention} onChange={toggle("mention")} /></SettingRow>
              <SettingRow title="每周总结" text="周一早上发送"><KouSwitch label="每周总结" checked={flags.weekly} onChange={toggle("weekly")} /></SettingRow>
            </>
          )}
        </div>
      </KouCard>
    </DemoPage>
  );
}
