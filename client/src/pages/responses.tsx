import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Table as TableIcon, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { formatDistanceToNow } from "date-fns";
import type { Form, Response } from "@shared/schema";

export default function Responses() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: form, isLoading: formLoading } = useQuery<Form>({
    queryKey: ["/api/forms", id],
  });

  const { data: responses, isLoading: responsesLoading } = useQuery<Response[]>({
    queryKey: ["/api/responses"],
    select: (data) => data.filter((r) => r.formId === id),
  });

  const isLoading = formLoading || responsesLoading;

  const getChartData = (fieldId: string) => {
    if (!responses || !form) return [];

    const field = form.fields.find((f) => f.id === fieldId);
    if (!field) return [];

    if (field.type === "select") {
      const counts: Record<string, number> = {};
      field.options?.forEach((option) => {
        counts[option] = 0;
      });
      
      responses.forEach((response) => {
        const value = response.data[fieldId];
        if (value && counts.hasOwnProperty(value)) {
          counts[value]++;
        }
      });

      return Object.entries(counts).map(([name, value]) => ({
        name,
        value,
      }));
    }

    if (field.type === "checkbox") {
      const trueCount = responses.filter((r) => r.data[fieldId] === true).length;
      const falseCount = responses.length - trueCount;
      return [
        { name: "Checked", value: trueCount },
        { name: "Unchecked", value: falseCount },
      ];
    }

    return [];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
            <Skeleton className="h-8 w-32" />
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-40 w-full" />
        </main>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center">
            <h3 className="text-lg font-semibold mb-2">Form Not Found</h3>
            <p className="text-sm text-muted-foreground mb-6">
              The form you're looking for doesn't exist.
            </p>
            <Button onClick={() => setLocation("/")}>Go to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold mb-2">{form.title}</h1>
          {form.description && (
            <p className="text-muted-foreground">{form.description}</p>
          )}
          <div className="flex items-center gap-4 mt-4">
            <Badge variant="secondary" data-testid="badge-response-count">
              {responses?.length || 0} Response{responses?.length !== 1 ? "s" : ""}
            </Badge>
            <Badge variant="outline">
              {form.fields.length} Field{form.fields.length !== 1 ? "s" : ""}
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="table" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="table" className="gap-2" data-testid="tab-table">
              <TableIcon className="h-4 w-4" />
              Table View
            </TabsTrigger>
            <TabsTrigger value="charts" className="gap-2" data-testid="tab-charts">
              <BarChart3 className="h-4 w-4" />
              Charts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="table">
            <Card>
              <CardHeader>
                <CardTitle>Response Data</CardTitle>
                <CardDescription>
                  All submitted responses in a sortable table
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!responses || responses.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <TableIcon className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No Responses Yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Share your form to start collecting responses
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-24">ID</TableHead>
                          {form.fields.map((field) => (
                            <TableHead key={field.id}>{field.label}</TableHead>
                          ))}
                          <TableHead className="w-48">Submitted</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {responses.map((response, idx) => (
                          <TableRow key={response.id} data-testid={`row-response-${idx}`}>
                            <TableCell className="font-mono text-xs">
                              #{idx + 1}
                            </TableCell>
                            {form.fields.map((field) => (
                              <TableCell key={field.id} data-testid={`cell-${response.id}-${field.id}`}>
                                {field.type === "checkbox"
                                  ? response.data[field.id]
                                    ? "Yes"
                                    : "No"
                                  : response.data[field.id] || "-"}
                              </TableCell>
                            ))}
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(response.submittedAt), {
                                addSuffix: true,
                              })}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="charts">
            {!responses || responses.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <BarChart3 className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No Data to Visualize</h3>
                  <p className="text-sm text-muted-foreground">
                    Charts will appear once you have responses
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {form.fields
                  .filter((field) => field.type === "select" || field.type === "checkbox")
                  .map((field) => {
                    const chartData = getChartData(field.id);
                    return (
                      <Card key={field.id}>
                        <CardHeader>
                          <CardTitle className="text-lg">{field.label}</CardTitle>
                          <CardDescription>Response distribution</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ChartContainer
                            config={{
                              value: {
                                label: "Responses",
                                color: "hsl(var(--chart-1))",
                              },
                            }}
                            className="h-64"
                          >
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                                <XAxis
                                  dataKey="name"
                                  className="text-xs"
                                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                                />
                                <YAxis
                                  className="text-xs"
                                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                                />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar
                                  dataKey="value"
                                  fill="hsl(var(--chart-1))"
                                  radius={[4, 4, 0, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </ChartContainer>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
