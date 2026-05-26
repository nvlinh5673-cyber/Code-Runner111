import { CLUBS } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Shield, ShieldAlert } from "lucide-react";

export default function AdminClubs() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Các Câu Lạc Bộ</h1>
          <p className="text-muted-foreground mt-1">Danh sách và trạng thái hoạt động của CLB</p>
        </div>
        <Button>Thêm CLB Mới</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b bg-muted/20">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Tìm tên CLB..." className="pl-9" />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên CLB</TableHead>
                <TableHead>Phân loại</TableHead>
                <TableHead>Thành viên</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CLUBS.map(club => (
                <TableRow key={club.id}>
                  <TableCell className="font-bold">{club.name}</TableCell>
                  <TableCell><Badge variant="outline">{club.category}</Badge></TableCell>
                  <TableCell>{club.memberCount}</TableCell>
                  <TableCell><Badge className="bg-green-600">Đang hoạt động</Badge></TableCell>
                  <TableCell className="text-right flex justify-end gap-2">
                    <Button size="sm" variant="outline"><Shield className="w-4 h-4 mr-2" /> Cấp quyền</Button>
                    <Button size="sm" variant="destructive"><ShieldAlert className="w-4 h-4 mr-2" /> Đình chỉ</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
