import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export default function AdminAnnouncements() {
  const { toast } = useToast();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Gửi thông báo thành công",
      description: "Hệ thống đã gửi thông báo đến toàn bộ sinh viên.",
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Thông Báo Toàn Hệ Thống</h1>

      <Card>
        <CardHeader>
          <CardTitle>Soạn thông báo IC-PDP</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSend} className="space-y-6">
            <div className="space-y-2">
              <Label>Nhóm đối tượng</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhóm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toàn bộ sinh viên tham gia CLB</SelectItem>
                  <SelectItem value="leaders">Ban chủ nhiệm các CLB</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Tiêu đề</Label>
              <Input required placeholder="VD: Hướng dẫn quy trình nộp kế hoạch học kỳ" />
            </div>

            <div className="space-y-2">
              <Label>Nội dung</Label>
              <Textarea rows={6} required placeholder="Nội dung thông báo..." />
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <Send className="w-4 h-4 mr-2" />
                Phát sóng
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
