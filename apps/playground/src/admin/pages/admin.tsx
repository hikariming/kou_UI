import { useState } from "react";
import {
  KouAvatar,
  KouButton,
  KouCard,
  KouCheckbox,
  KouDataTable,
  KouField,
  KouInput,
  KouModal,
  KouSelect,
  KouSwitch
} from "@kou-ui/react";
import { DemoPage, downloadCsv, Line, matches, PEOPLE, SearchBox, Toolbar, useNotify } from "../shared.js";

const ROLES = ["管理员", "内容编辑", "审核员", "访客"] as const;
const ROLE_OPTIONS = ROLES.map((value) => ({ value: value as string, label: value }));

const INITIAL_MEMBERS = PEOPLE.map((name, i) => ({
  id: i + 1,
  name,
  email: `user${i + 1}@example.com`,
  role: ROLES[i === 0 ? 0 : (i % 3) + 1] as string,
  active: i !== 5
}));

export function MembersPage() {
  const notify = useNotify();
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>(ROLES[1]);
  const [tried, setTried] = useState(false);
  const emailError = /^\S+@\S+\.\S+$/.test(email) ? undefined : "请输入正确的邮箱";
  const rows = members.filter((m) => matches(query, m.name, m.email));
  const patch = (id: number, next: Partial<(typeof INITIAL_MEMBERS)[number]>) => setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...next } : m)));

  return (
    <DemoPage
      title="成员"
      actions={<KouButton variant="primary" onClick={() => { setEmail(""); setTried(false); setOpen(true); }}>邀请成员</KouButton>}
    >
      <KouCard title={`${members.length} 位成员`} extra={<SearchBox value={query} onChange={setQuery} placeholder="搜索姓名或邮箱" />}>
        <KouDataTable
          rows={rows}
          getRowKey={(r) => String(r.id)}
          emptyText="没有找到成员"
          columns={[
            { key: "name", header: "成员", render: (r) => <span className="flex items-center gap-3 whitespace-nowrap"><KouAvatar name={r.name} /><span><span className="block font-semibold">{r.name}</span><span style={{ color: "var(--ink-2)" }}>{r.email}</span></span></span> },
            { key: "role", header: "角色", render: (r) => <KouSelect className="w-28" aria-label={`${r.name}的角色`} value={r.role} onChange={(next) => { patch(r.id, { role: next }); notify(`${r.name} 已改为${next}`); }} options={ROLE_OPTIONS} /> },
            { key: "active", header: "启用", render: (r) => <KouSwitch label={`启用${r.name}`} checked={r.active} onChange={(active) => patch(r.id, { active })} /> }
          ]}
        />
      </KouCard>
      <KouModal
        open={open}
        onClose={() => setOpen(false)}
        title="邀请成员"
        footer={
          <KouButton
            variant="primary"
            onClick={() => {
              setTried(true);
              if (emailError) return;
              setMembers((prev) => [...prev, { id: Date.now(), name: email.split("@")[0], email, role, active: true }]);
              setOpen(false);
              notify("成员已添加，示例不会发送邮件");
            }}
          >
            邀请
          </KouButton>
        }
      >
        <div className="space-y-4">
          <KouField label="邮箱" required error={tried ? emailError : undefined}><KouInput type="email" value={email} aria-invalid={tried && Boolean(emailError)} onChange={(e) => setEmail(e.target.value)} /></KouField>
          <KouField label="角色"><KouSelect value={role} onChange={setRole} options={ROLE_OPTIONS} /></KouField>
        </div>
      </KouModal>
    </DemoPage>
  );
}

const PERMISSIONS = ["查看内容", "编辑内容", "发布内容", "删除内容", "管理成员", "查看日志"] as const;

export function RolesPage() {
  const notify = useNotify();
  const [grants, setGrants] = useState<readonly string[]>(["1/0", "1/1", "2/0", "2/2", "2/5", "3/0"]);
  const [dirty, setDirty] = useState(false);
  return (
    <DemoPage title="角色权限" description="管理员始终拥有全部权限。" actions={<KouButton variant="primary" disabled={!dirty} onClick={() => { setDirty(false); notify("权限已保存"); }}>保存</KouButton>}>
      <KouCard>
        <KouDataTable
          rows={PERMISSIONS}
          getRowKey={(p) => p}
          columns={[
            { key: "permission", header: "权限", render: (p) => <Line strong>{p}</Line> },
            ...ROLES.map((role, roleIdx) => ({
              key: role,
              header: role,
              render: (p: string) => {
                const key = `${roleIdx}/${(PERMISSIONS as readonly string[]).indexOf(p)}`;
                const admin = role === "管理员";
                return (
                  <KouCheckbox
                    aria-label={`${role}：${p}`}
                    checked={admin || grants.includes(key)}
                    disabled={admin}
                    onChange={(on) => { setDirty(true); setGrants((prev) => (on ? [...prev, key] : prev.filter((g) => g !== key))); }}
                  />
                );
              }
            }))
          ]}
        />
      </KouCard>
    </DemoPage>
  );
}

const LOGS = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  time: `2026-12-${String(26 - Math.floor(i / 5)).padStart(2, "0")} ${String(18 - (i % 5) * 2).padStart(2, "0")}:${String((i * 17) % 60).padStart(2, "0")}`,
  user: PEOPLE[(i * 2) % PEOPLE.length] as string,
  action: ["登录", "编辑文档", "发布页面", "修改权限", "导出数据"][i % 5],
  target: ["后台", "使用说明", "首页", "编辑角色", "任务列表"][i % 5]
}));

export function LogsPage() {
  const [query, setQuery] = useState("");
  const [user, setUser] = useState("all");
  const rows = LOGS.filter((r) => matches(query, r.action, r.target) && (user === "all" || r.user === user));
  return (
    <DemoPage title="操作日志" actions={<KouButton onClick={() => downloadCsv("操作日志", ["时间", "成员", "操作", "对象"], rows.map((r) => [r.time, r.user, r.action, r.target]))}>导出</KouButton>}>
      <KouCard>
        <div className="space-y-4">
          <Toolbar>
            <SearchBox value={query} onChange={setQuery} placeholder="搜索操作或对象" />
            <KouSelect className="w-36" aria-label="成员" value={user} onChange={setUser} options={[{ value: "all", label: "全部成员" }, ...PEOPLE.map((name) => ({ value: name as string, label: name }))]} />
          </Toolbar>
          <KouDataTable
            rows={rows}
            getRowKey={(r) => String(r.id)}
            pageSize={12}
            emptyText="没有符合条件的记录"
            columns={[
              { key: "time", header: "时间", mono: true, sortValue: (r) => r.time, render: (r) => <Line>{r.time}</Line> },
              { key: "user", header: "成员", render: (r) => <Line>{r.user}</Line> },
              { key: "action", header: "操作", render: (r) => <Line strong>{r.action}</Line> },
              { key: "target", header: "对象", render: (r) => <Line>{r.target}</Line> }
            ]}
          />
        </div>
      </KouCard>
    </DemoPage>
  );
}
