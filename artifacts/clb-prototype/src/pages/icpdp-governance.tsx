import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle, CheckCircle, XCircle, Clock, Lock, Shield, Users,
  Copy, Zap, FileEdit, BarChart2, Timer,
} from "lucide-react";

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function SLABadge({ days, slaLimit = 5 }: { days: number; slaLimit?: number }) {
  if (days >= slaLimit) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-semibold">
      <AlertTriangle className="w-3 h-3" /> LEO THANG ({days}d)
    </span>
  );
  if (days >= slaLimit - 2) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" /> Sắp hạn ({days}d)
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
      <CheckCircle className="w-3 h-3" /> Trong hạn ({days}d)
    </span>
  );
}

export default function IcpdpGovernance() {
  const { toast } = useToast();
  const { currentUser } = useRole();
  const {
    closedEditRequests, pointCorrectionRequests, successionRequests,
    approveClosedEditRequest, rejectClosedEditRequest,
    approvePointCorrection, rejectPointCorrection,
    approveSuccessionRequest, rejectSuccessionRequest,
    systemConfigs,
  } = useAppStore();

  const [rejectReason, setRejectReason] = useState("");
  const [rejectTarget, setRejectTarget] = useState<{ id: string; type: 'cer' | 'pcr' | 'sr' } | null>(null);
  const [tokenVisible, setTokenVisible] = useState<string | null>(null);

  const slaLimit = parseInt(systemConfigs.find(c => c.key === 'sla_escalation_days')?.value ?? '5');

  const pendingCER = closedEditRequests.filter(r => r.status === 'Pending');
  const pendingPCR = pointCorrectionRequests.filter(r => r.status === 'Pending');
  const pendingSR  = successionRequests.filter(r => r.status === 'Pending');
  const totalPending = pendingCER.length + pendingPCR.length + pendingSR.length;
  const escalated = [
    ...pendingCER.map(r => daysSince(r.createdAt)),
    ...pendingPCR.map(r => daysSince(r.createdAt)),
    ...pendingSR.map(r => daysSince(r.createdAt)),
  ].filter(d => d >= slaLimit).length;

  function handleApprove(id: string, type: 'cer' | 'pcr' | 'sr') {
    if (type === 'cer') {
      approveClosedEditRequest(id);
      const req = closedEditRequests.find(r => r.id === id);
      setTokenVisible(id);
      toast({ title: "ClosedEditRequest đã duyệt", description: "OVERRIDE_TOKEN đã được tạo (hết hạn sau 30 phút). Admin có thể thực hiện chỉnh sửa." });
    } else if (type === 'pcr') {
      approvePointCorrection(id);
      toast({ title: "Point Correction đã duyệt", description: "Điểm đã được cập nhật trong hệ thống." });
    } else {
      approveSuccessionRequest(id);
      toast({ title: "Kế nhiệm Vice-Leader đã duyệt", description: "Thành viên mới đã được chỉ định làm Vice-Leader." });
    }
  }

  function handleReject() {
    if (!rejectTarget) return;
    const { id, type } = rejectTarget;
    if (type === 'cer') rejectClosedEditRequest(id);
    else if (type === 'pcr') rejectPointCorrection(id, rejectReason);
    else rejectSuccessionRequest(id);
    toast({ title: "Đã từ chối yêu cầu" });
    setRejectTarget(null); setRejectReason("");
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quản Trị Ngoại Lệ</h1>
          <p className="text-muted-foreground mt-1">BR-G01 (ClosedEdit) · BR-G02 (SLA Escalation) · BR-G04 (Vice-Leader Succession)</p>
        </div>
        <div className="flex gap-3">
          <div className="text-center bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-2xl font-bold text-amber-700">{totalPending}</p>
            <p className="text-xs text-muted-foreground">Chờ xử lý</p>
          </div>
          {escalated > 0 && (
            <div className="text-center bg-red-50 border border-red-300 rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-red-700">{escalated}</p>
              <p className="text-xs text-muted-foreground">Leo thang</p>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="sla">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sla" className="gap-2">
            <Timer className="w-4 h-4" /> SLA Monitor ({totalPending})
          </TabsTrigger>
          <TabsTrigger value="closed-edit" className="gap-2">
            <Lock className="w-4 h-4" /> Sửa Sự Kiện Đóng ({pendingCER.length})
          </TabsTrigger>
          <TabsTrigger value="succession" className="gap-2">
            <Users className="w-4 h-4" /> Kế Nhiệm Phó CLB ({pendingSR.length})
          </TabsTrigger>
        </TabsList>

        {/* ─── Tab 1: SLA Monitor ─── */}
        <TabsContent value="sla" className="space-y-4 mt-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Timer className="w-4 h-4" /> BR-G02: Quy tắc SLA</p>
            <ul className="space-y-1 text-xs">
              <li>• Mọi yêu cầu IC-PDP cần xử lý trong <strong>{slaLimit} ngày làm việc</strong>.</li>
              <li>• Quá {slaLimit} ngày → <span className="text-red-600 font-semibold">Leo thang</span> lên System Admin.</li>
              <li>• Quá 10 ngày → Yêu cầu tự động Expired, BĐH phải submit lại.</li>
            </ul>
          </div>

          {totalPending === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500 opacity-60" />
              <p>Không có yêu cầu nào đang chờ xử lý.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {pendingCER.map(r => (
                <SLARow key={r.id} id={r.id} type="cer" title={`[CER] Sửa sự kiện đóng: ${r.eventName}`}
                  requestedBy={r.requestedBy} createdAt={r.createdAt} slaDeadline={r.slaDeadline}
                  days={daysSince(r.createdAt)} slaLimit={slaLimit}
                  onApprove={() => handleApprove(r.id, 'cer')}
                  onReject={() => setRejectTarget({ id: r.id, type: 'cer' })} />
              ))}
              {pendingPCR.map(r => (
                <SLARow key={r.id} id={r.id} type="pcr" title={`[PCR] Sửa điểm: ${r.userName} — ${r.eventName}`}
                  requestedBy={r.requestedBy} createdAt={r.createdAt} slaDeadline={r.slaDeadline}
                  days={daysSince(r.createdAt)} slaLimit={slaLimit}
                  onApprove={() => handleApprove(r.id, 'pcr')}
                  onReject={() => setRejectTarget({ id: r.id, type: 'pcr' })} />
              ))}
              {pendingSR.map(r => {
                const deadline = new Date(r.deadline);
                const hoursLeft = Math.floor((deadline.getTime() - Date.now()) / 3600000);
                return (
                  <SLARow key={r.id} id={r.id} type="sr" title={`[SR-G04] Kế nhiệm Phó CLB: ${r.clubName}`}
                    requestedBy={r.nominatedBy} createdAt={r.createdAt}
                    slaDeadline={r.deadline}
                    days={daysSince(r.createdAt)} slaLimit={2}
                    onApprove={() => handleApprove(r.id, 'sr')}
                    onReject={() => setRejectTarget({ id: r.id, type: 'sr' })}
                    extra={<span className={`text-xs ${hoursLeft < 12 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>Hạn 48h: còn {hoursLeft}h</span>} />
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 2: Closed Edit Requests (BR-G01) ─── */}
        <TabsContent value="closed-edit" className="space-y-4 mt-4">
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Lock className="w-4 h-4" /> BR-G01: ClosedEditRequest — Luồng ngoại lệ hợp lệ của BR-C15</p>
            <ul className="space-y-1 text-xs">
              <li>• BĐH gửi yêu cầu kèm lý do → IC-PDP phê duyệt → Admin nhận OVERRIDE_TOKEN.</li>
              <li>• Token hết hạn sau <strong>30 phút</strong>. Admin phải dùng token để thực hiện chỉnh sửa.</li>
              <li>• Mọi thao tác được ghi đầy đủ vào OverrideAuditLog.</li>
            </ul>
          </div>

          {closedEditRequests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Lock className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Chưa có ClosedEditRequest nào.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {closedEditRequests.map(r => {
                const days = daysSince(r.createdAt);
                const statusMeta = r.status === 'Approved' ? { cls: 'bg-green-100 text-green-700 border-green-200', label: 'Đã duyệt' }
                  : r.status === 'Rejected' ? { cls: 'bg-red-100 text-red-700 border-red-200', label: 'Từ chối' }
                  : { cls: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Chờ duyệt' };
                return (
                  <Card key={r.id} className={r.status === 'Pending' ? 'border-amber-200' : r.status === 'Approved' ? 'border-green-200' : 'border-red-200'}>
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{r.eventName}</p>
                          <p className="text-xs text-muted-foreground">Yêu cầu bởi: {r.requestedBy} · {r.createdAt}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <SLABadge days={days} slaLimit={slaLimit} />
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>{statusMeta.label}</span>
                        </div>
                      </div>
                      <p className="text-sm bg-zinc-50 border rounded-lg p-3">{r.reason}</p>

                      {r.status === 'Approved' && r.overrideToken && (
                        <div className="p-3 bg-green-50 border border-green-300 rounded-xl space-y-2">
                          <p className="text-sm font-semibold text-green-800 flex items-center gap-2"><Shield className="w-4 h-4" /> OVERRIDE_TOKEN đã tạo</p>
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-white border rounded px-2 py-1 font-mono flex-1 text-green-700">{r.overrideToken}</code>
                            <Button size="sm" variant="outline" className="text-xs" onClick={() => { navigator.clipboard.writeText(r.overrideToken ?? ''); toast({ title: "Đã sao chép token" }); }}>
                              <Copy className="w-3 h-3 mr-1" /> Copy
                            </Button>
                          </div>
                          {r.tokenExpiresAt && (
                            <p className="text-xs text-green-600">Hết hạn: {new Date(r.tokenExpiresAt).toLocaleTimeString('vi-VN')} · Còn {Math.max(0, Math.floor((new Date(r.tokenExpiresAt).getTime() - Date.now()) / 60000))} phút</p>
                          )}
                        </div>
                      )}

                      {r.status === 'Pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(r.id, 'cer')} className="gap-2">
                            <CheckCircle className="w-3 h-3" /> Phê duyệt — Tạo token
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setRejectTarget({ id: r.id, type: 'cer' })}>
                            <XCircle className="w-3 h-3 mr-1" /> Từ chối
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 3: Vice-Leader Succession (BR-G04) ─── */}
        <TabsContent value="succession" className="space-y-4 mt-4">
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-sm text-indigo-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Users className="w-4 h-4" /> BR-G04: Vice-Leader Succession</p>
            <ul className="space-y-1 text-xs">
              <li>• Khi Vice-Leader bị inactive: Leader đề xuất thành viên thay thế trong <strong>24h</strong>.</li>
              <li>• IC-PDP xác nhận trong <strong>48h</strong> — quá hạn → BR-G02 leo thang.</li>
              <li>• Nếu Leader không đề xuất trong 24h: IC-PDP chủ động chỉ định.</li>
            </ul>
          </div>

          {successionRequests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Không có yêu cầu kế nhiệm nào đang chờ.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {successionRequests.map(r => {
                const deadline = new Date(r.deadline);
                const hoursLeft = Math.floor((deadline.getTime() - Date.now()) / 3600000);
                const isUrgent = hoursLeft < 12;
                const statusMeta = r.status === 'Approved' ? { cls: 'bg-green-100 text-green-700 border-green-200', label: 'Đã duyệt' }
                  : r.status === 'Rejected' ? { cls: 'bg-red-100 text-red-700 border-red-200', label: 'Từ chối' }
                  : { cls: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Chờ duyệt' };
                return (
                  <Card key={r.id} className={`${isUrgent && r.status === 'Pending' ? 'border-red-400 shadow-sm' : ''}`}>
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{r.clubName}</p>
                          <p className="text-xs text-muted-foreground">Đề xuất bởi: {r.nominatedBy} · {new Date(r.createdAt).toLocaleDateString('vi-VN')}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                          {r.status === 'Pending' && (
                            <span className={`text-xs font-semibold ${isUrgent ? 'text-red-600' : 'text-amber-600'}`}>
                              {hoursLeft > 0 ? `Còn ${hoursLeft}h` : 'Đã quá hạn'}
                            </span>
                          )}
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>{statusMeta.label}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-zinc-50 border rounded-lg p-3">
                          <p className="text-xs text-muted-foreground mb-1">Ứng viên đề xuất</p>
                          <p className="font-semibold">{r.candidateName}</p>
                          <Badge variant="outline" className="text-xs mt-1">Vice-Leader mới</Badge>
                        </div>
                        <div className="bg-zinc-50 border rounded-lg p-3">
                          <p className="text-xs text-muted-foreground mb-1">Hạn xác nhận IC-PDP</p>
                          <p className="font-semibold">{deadline.toLocaleString('vi-VN')}</p>
                          {r.status === 'Pending' && (
                            <p className={`text-xs mt-1 ${isUrgent ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                              {hoursLeft > 0 ? `Còn ${hoursLeft} giờ` : 'Quá hạn'}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-sm bg-zinc-50 border rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Lý do đề xuất</p>
                        <p>{r.reason}</p>
                      </div>

                      {r.status === 'Approved' && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span><strong>{r.candidateName}</strong> đã được chỉ định làm Vice-Leader của {r.clubName}.</span>
                        </div>
                      )}

                      {r.status === 'Pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(r.id, 'sr')} className="gap-2">
                            <CheckCircle className="w-3 h-3" /> Xác nhận kế nhiệm
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setRejectTarget({ id: r.id, type: 'sr' })}>
                            <XCircle className="w-3 h-3 mr-1" /> Từ chối
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={v => { if (!v) setRejectTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-red-700"><XCircle className="w-4 h-4" /> Từ chối yêu cầu</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Lý do từ chối (tùy chọn)</Label>
              <Textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Mô tả lý do từ chối..." />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>Hủy</Button>
              <Button variant="destructive" onClick={handleReject}>Xác nhận từ chối</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SLARow({ id, type, title, requestedBy, createdAt, slaDeadline, days, slaLimit, onApprove, onReject, extra }: {
  id: string; type: string; title: string; requestedBy: string;
  createdAt: string; slaDeadline: string; days: number; slaLimit: number;
  onApprove: () => void; onReject: () => void; extra?: React.ReactNode;
}) {
  return (
    <Card className={days >= slaLimit ? 'border-red-300 bg-red-50/30' : ''}>
      <CardContent className="py-3 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{title}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
            <span>Yêu cầu bởi: {requestedBy}</span>
            <span>Nộp: {createdAt}</span>
            <span>Hạn SLA: {slaDeadline}</span>
            {extra}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SLABadge days={days} slaLimit={slaLimit} />
          <Button size="sm" onClick={onApprove} className="h-7 text-xs gap-1"><CheckCircle className="w-3 h-3" /> Duyệt</Button>
          <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200" onClick={onReject}><XCircle className="w-3 h-3 mr-0.5" /> Từ chối</Button>
        </div>
      </CardContent>
    </Card>
  );
}
