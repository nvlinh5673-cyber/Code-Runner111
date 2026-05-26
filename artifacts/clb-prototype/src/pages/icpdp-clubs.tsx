import { useState } from "react";
import { CLUBS } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

type ClubStatus = 'active' | 'suspended' | 'dissolved';

interface ClubWithStatus {
  id: string; name: string; category: string; description: string;
  memberCount: number; recruiting: boolean; logo: string;
  status: ClubStatus;
}

const INITIAL: ClubWithStatus[] = CLUBS.map((c, i) => ({
  ...c,
  status: i === 0 ? 'active' : i === 5 ? 'suspended' : 'active',
}));

const STATUS_META: Record<ClubStatus, { label: string; cls: string }> = {
  active:    { label: 'Hoạt động',  cls: 'bg-green-100 text-green-800' },
  suspended: { label: 'Tạm ngừng', cls: 'bg-amber-100 text-amber-800' },
  dissolved: { label: 'Giải thể',  cls: 'bg-red-100 text-red-700' },
};

export default function IcpdpClubs() {
  const { toast } = useToast();
  const [clubs, setClubs] = useState<ClubWithStatus[]>(INITIAL);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ClubWithStatus | null>(null);
  const [action, setAction] = useState<'suspend' | 'activate' | 'dissolve' | null>(null);

  const filtered = clubs.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  function handleAction() {
    if (!selected || !action) return;
    const map: Record<string, ClubStatus> = { suspend: 'suspended', activate: 'active', dissolve: 'dissolved' };
    setClubs(prev => prev.map(c => c.id === selected.id ? { ...c, status: map[action] as ClubStatus } : c));
    const label = { suspend: 'đã tạm ngừng', activate: 'đã kích hoạt lại', dissolve: 'đã giải thể' }[action];
    toast({ title: `CLB "${selected.name}" ${label}` });
    setSelected(null); setAction(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý CLB</h1>
          <p className="text-muted-foreground mt-1">Giám sát và quản trị hoạt động các câu lạc bộ</p>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full font-medium">{clubs.filter(c => c.status === 'active').length} hoạt động</span>
          {clubs.filter(c => c.status === 'suspended').length > 0 && (
            <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-medium">{clubs.filter(c => c.status === 'suspended').length} tạm ngừng</span>
          )}
        </div>
      </div>

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </span>
        <Input placeholder="Tìm tên CLB..." className="pl-9 h-9 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(club => {
          const sMeta = STATUS_META[club.status];
          return (
            <Card key={club.id} className={club.status === 'dissolved' ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <img src={club.logo} alt={club.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-bold truncate">{club.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${sMeta.cls}`}>{sMeta.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{club.category} · {club.memberCount} thành viên</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{club.description}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 justify-end">
                  <Link href={`/clubs/${club.id}`}>
                    <Button size="sm" variant="outline" className="h-7 text-xs">Chi tiết</Button>
                  </Link>
                  {club.status === 'active' && (
                    <Button size="sm" variant="outline" className="h-7 text-xs text-amber-600 border-amber-200 hover:bg-amber-50"
                      onClick={() => { setSelected(club); setAction('suspend'); }}>Tạm ngừng</Button>
                  )}
                  {club.status === 'suspended' && (
                    <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700"
                      onClick={() => { setSelected(club); setAction('activate'); }}>Kích hoạt</Button>
                  )}
                  {club.status !== 'dissolved' && (
                    <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => { setSelected(club); setAction('dissolve'); }}>Giải thể</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selected} onOpenChange={v => { if (!v) { setSelected(null); setAction(null); }}}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className={action === 'dissolve' ? 'text-red-600' : action === 'activate' ? 'text-green-700' : 'text-amber-700'}>
              {action === 'suspend' ? 'Tạm ngừng CLB' : action === 'activate' ? 'Kích hoạt lại CLB' : 'Giải thể CLB'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {action === 'suspend'   && `Tạm ngừng hoạt động của "${selected?.name}"?`}
            {action === 'activate'  && `Kích hoạt lại "${selected?.name}"?`}
            {action === 'dissolve'  && `Xác nhận giải thể "${selected?.name}"? Thao tác này không thể hoàn tác.`}
          </p>
          <div className="flex gap-2 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => { setSelected(null); setAction(null); }}>Hủy</Button>
            <Button className={`flex-1 ${action === 'activate' ? 'bg-green-600 hover:bg-green-700' : ''}`}
              variant={action === 'dissolve' || action === 'suspend' ? 'destructive' : 'default'}
              onClick={handleAction}>Xác nhận</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
