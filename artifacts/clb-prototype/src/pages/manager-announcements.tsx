import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export default function ManagerAnnouncements() {
  const { toast } = useToast();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Gửi thông báo thành công",
      description: "Thông báo đã được gửi đến nhóm đối tượng đã chọn.",
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Gửi Thông Báo</h1>

      <Card>
        <CardHeader>
          <CardTitle>Soạn thông báo mới</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSend} className="space-y-6">
            <div className="space-y-2">
              <Label>Nhóm nhận thông báo</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhóm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả thành viên CLB</SelectItem>
                  <SelectItem value="core">Ban điều hành (Core Team)</SelectItem>
                  <SelectItem value="pending">Thành viên chờ duyệt</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Tiêu đề</Label>
              <Input required placeholder="VD: Thay đổi lịch họp tuần này" />
            </div>

            <div className="space-y-2">
              <Label>Nội dung</Label>
              <Textarea rows={6} required placeholder="Nhập nội dung chi tiết..." />
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <Send className="w-4 h-4 mr-2" />
                Gửi thông báo
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
