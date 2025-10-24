import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, FileText, BarChart3, Trash2, ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatDistanceToNow } from "date-fns";
import type { Form, Response } from "@shared/schema";

export default function Dashboard() {
  const { data: forms, isLoading } = useQuery<Form[]>({
    queryKey: ["/api/forms"],
  });

  const { data: allResponses } = useQuery<Response[]>({
    queryKey: ["/api/responses"],
  });

  const getResponseCount = (formId: string) => {
    return allResponses?.filter((r) => r.formId === formId).length || 0;
  };

  const totalForms = forms?.length || 0;
  const totalResponses = allResponses?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-semibold">FormFlow</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/builder">
              <Button data-testid="button-create-form" className="gap-2">
                <Plus className="h-4 w-4" />
                Create Form
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Forms</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-forms">
                {totalForms}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Active form{totalForms !== 1 ? "s" : ""}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-responses">
                {totalResponses}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                All time submissions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Responses</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {totalForms > 0 ? Math.round(totalResponses / totalForms) : 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Per form
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-4">
          <h2 className="text-2xl font-semibold">Your Forms</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Create, manage, and analyze your forms
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : forms && forms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => (
              <Card key={form.id} className="hover-elevate" data-testid={`card-form-${form.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-2">{form.title}</CardTitle>
                    <Badge variant="secondary" data-testid={`badge-responses-${form.id}`}>
                      {getResponseCount(form.id)}
                    </Badge>
                  </div>
                  {form.description && (
                    <CardDescription className="line-clamp-2">
                      {form.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span>{form.fields.length} field{form.fields.length !== 1 ? "s" : ""}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Created {formatDistanceToNow(new Date(form.createdAt), { addSuffix: true })}
                  </p>
                </CardContent>
                <CardFooter className="flex gap-2 flex-wrap">
                  <Link href={`/builder/${form.id}`}>
                    <Button variant="outline" size="sm" className="gap-2" data-testid={`button-edit-${form.id}`}>
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/form/${form.id}`}>
                    <Button variant="outline" size="sm" className="gap-2" data-testid={`button-view-${form.id}`}>
                      <ExternalLink className="h-3 w-3" />
                      View
                    </Button>
                  </Link>
                  <Link href={`/responses/${form.id}`}>
                    <Button variant="outline" size="sm" className="gap-2" data-testid={`button-responses-${form.id}`}>
                      <BarChart3 className="h-3 w-3" />
                      Responses
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No forms yet</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                Get started by creating your first form. Build simple forms with text inputs, dropdowns, and checkboxes.
              </p>
              <Link href="/builder">
                <Button data-testid="button-create-first-form" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Your First Form
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
