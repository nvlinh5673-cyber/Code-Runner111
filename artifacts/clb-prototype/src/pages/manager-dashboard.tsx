import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Calendar as CalendarIcon, UserCheck, Activity } from "lucide-react";
import { MEMBERS, EVENTS } from "@/data/mockData";
import { Link } from "wouter";

export default function ManagerDashboard() {
  const pendingMembers = MEMBERS.filter(m => m.status === 'Pending').length;
  const activeMembers = MEMBERS.filter(m => m.status === 'Active').length;
  const upcomingEvents = EVENTS.filter(e => e.status === 'upcoming' && e.clubId === '1').length; // Assuming managing club 1

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý IT Club</h1>
          <p className="text-muted-foreground mt-1">Tổng quan hoạt động và nhân sự câu lạc bộ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Thành viên Active</p>
                <p className="text-3xl font-bold">{activeMembers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Đơn chờ duyệt</p>
                <p className="text-3xl font-bold">{pendingMembers}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Sự kiện sắp tới</p>
                <p className="text-3xl font-bold">{upcomingEvents}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CalendarIcon className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Engagement Rate</p>
                <p className="text-3xl font-bold">85%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Hành động nhanh</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Link href="/manager/events/create">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <CalendarIcon className="w-6 h-6 text-primary" />
                Tạo sự kiện mới
              </Button>
            </Link>
            <Link href="/manager/checkin">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <UserCheck className="w-6 h-6 text-primary" />
                Điểm danh QR
              </Button>
            </Link>
            <Link href="/manager/members">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <Users className="w-6 h-6 text-primary" />
                Quản lý thành viên
              </Button>
            </Link>
            <Link href="/manager/announcements">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <Activity className="w-6 h-6 text-primary" />
                Gửi thông báo
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Đơn tham gia chờ duyệt</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {MEMBERS.filter(m => m.status === 'Pending').map(member => (
                <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-bold">{member.name}</p>
                    <p className="text-xs text-muted-foreground">Đăng ký ngày: {member.joinDate}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">Từ chối</Button>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">Duyệt</Button>
                  </div>
                </div>
              ))}
              {pendingMembers === 0 && (
                <p className="text-center text-muted-foreground py-4">Không có đơn nào chờ duyệt</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
