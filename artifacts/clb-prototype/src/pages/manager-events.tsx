import { useState } from "react";
import { EVENTS } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "wouter";
import { Calendar, Users, MapPin, MoreHorizontal, Plus } from "lucide-react";

export default function ManagerEvents() {
  const clubEvents = EVENTS.filter(e => e.clubId === '1'); // Assume managing IT Club
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  const filteredEvents = clubEvents.filter(e => filter === 'all' || e.status === filter);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Sự kiện</h1>
          <p className="text-muted-foreground mt-1">Lên kế hoạch và theo dõi các hoạt động</p>
        </div>
        <Link href="/manager/events/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Tạo sự kiện
          </Button>
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        <Button variant={filter === 'all' ? "default" : "outline"} onClick={() => setFilter('all')} size="sm">Tất cả</Button>
        <Button variant={filter === 'upcoming' ? "default" : "outline"} onClick={() => setFilter('upcoming')} size="sm">Sắp diễn ra</Button>
        <Button variant={filter === 'past' ? "default" : "outline"} onClick={() => setFilter('past')} size="sm">Đã kết thúc</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Tên sự kiện</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Thời gian & Địa điểm</TableHead>
                <TableHead>Người tham dự</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map(event => (
                <TableRow key={event.id}>
                  <TableCell>
                    <div className="font-bold text-base">{event.title}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={event.status === 'upcoming' ? 'default' : 'secondary'} className={event.status === 'upcoming' ? 'bg-primary' : ''}>
                      {event.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã kết thúc'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(event.date).toLocaleString('vi-VN')}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.location}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium flex items-center gap-1"><Users className="w-3 h-3 text-primary" /> {event.registered} / {event.capacity}</span>
                      <div className="w-24 bg-secondary h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full" style={{ width: `${Math.min(100, (event.registered / event.capacity) * 100)}%` }} />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Sửa</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredEvents.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">Không có sự kiện nào.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
