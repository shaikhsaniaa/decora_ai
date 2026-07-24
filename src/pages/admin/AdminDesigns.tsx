import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "./AdminLayout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const AdminDesigns = () => {
  const queryClient = useQueryClient();

  const { data: designs, isLoading } = useQuery({
    queryKey: ["admin-designs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("designs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-designs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-total-designs"] });
      toast.success("Design deleted");
    },
    onError: () => toast.error("Failed to delete design"),
  });

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">Generated Designs</h1>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : designs && designs.length > 0 ? (
        <div className="rounded-lg border bg-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room Type</TableHead>
                <TableHead>Style</TableHead>
                <TableHead>Theme</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {designs.map((design) => (
                <TableRow key={design.id}>
                  <TableCell className="capitalize">{design.room_type.replace("-", " ")}</TableCell>
                  <TableCell className="capitalize">{design.style}</TableCell>
                  <TableCell className="capitalize">{design.mood_theme.replace("-", " ")}</TableCell>
                  <TableCell className="capitalize">{design.budget_feel.replace("-", " ")}</TableCell>
                  <TableCell>{format(new Date(design.created_at), "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (confirm("Delete this design?")) {
                          deleteMutation.mutate(design.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="text-muted-foreground">No designs found.</p>
      )}
    </AdminLayout>
  );
};

export default AdminDesigns;
