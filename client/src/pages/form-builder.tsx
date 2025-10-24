import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, GripVertical, FileText, ChevronDown, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { FormField, InsertForm, Form } from "@shared/schema";
import { nanoid } from "nanoid";

export default function FormBuilder() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const { data: existingForm, isLoading } = useQuery<Form>({
    queryKey: ["/api/forms", id],
    enabled: !!id,
  });

  useEffect(() => {
    if (existingForm) {
      setTitle(existingForm.title);
      setDescription(existingForm.description || "");
      setFields(existingForm.fields);
    }
  }, [existingForm]);

  const createFormMutation = useMutation({
    mutationFn: async (data: InsertForm) => {
      return await apiRequest("POST", "/api/forms", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({
        title: "Success",
        description: "Form created successfully",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create form",
        variant: "destructive",
      });
    },
  });

  const updateFormMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertForm }) => {
      return await apiRequest("PATCH", `/api/forms/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({
        title: "Success",
        description: "Form updated successfully",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update form",
        variant: "destructive",
      });
    },
  });

  const addField = (type: FormField["type"]) => {
    const newField: FormField = {
      id: nanoid(),
      type,
      label: type === "text" ? "Text Question" : type === "select" ? "Select Question" : "Checkbox Question",
      required: false,
      options: type === "select" ? ["Option 1", "Option 2"] : undefined,
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newField.id);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const deleteField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
    if (selectedFieldId === id) {
      setSelectedFieldId(null);
    }
  };

  const moveField = (index: number, direction: "up" | "down") => {
    const newFields = [...fields];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= fields.length) return;
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    setFields(newFields);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({
        title: "Validation Error",
        description: "Form title is required",
        variant: "destructive",
      });
      return;
    }
    if (fields.length === 0) {
      toast({
        title: "Validation Error",
        description: "Form must have at least one field",
        variant: "destructive",
      });
      return;
    }

    const formData = { title, description, fields };
    
    if (id) {
      updateFormMutation.mutate({ id, data: formData });
    } else {
      createFormMutation.mutate(formData);
    }
  };

  const selectedField = fields.find((f) => f.id === selectedFieldId);
  const isPending = createFormMutation.isPending || updateFormMutation.isPending;

  if (isLoading && id) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
            <Skeleton className="h-8 w-32" />
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-96 w-full" />
        </main>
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
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setLocation("/")}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-testid="button-save"
            >
              {isPending ? (id ? "Updating..." : "Creating...") : (id ? "Update Form" : "Create Form")}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Field Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => addField("text")}
                  data-testid="button-add-text"
                >
                  <FileText className="h-4 w-4" />
                  Text Input
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => addField("select")}
                  data-testid="button-add-select"
                >
                  <ChevronDown className="h-4 w-4" />
                  Select Dropdown
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => addField("checkbox")}
                  data-testid="button-add-checkbox"
                >
                  <CheckSquare className="h-4 w-4" />
                  Checkbox
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-6">
            <Card>
              <CardHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="form-title">Form Title</Label>
                    <Input
                      id="form-title"
                      placeholder="Enter form title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="mt-2"
                      data-testid="input-form-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="form-description">Description (Optional)</Label>
                    <Textarea
                      id="form-description"
                      placeholder="Enter form description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="mt-2 resize-none"
                      rows={2}
                      data-testid="input-form-description"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {fields.length === 0 ? (
                  <div className="border-2 border-dashed rounded-lg p-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Plus className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Add fields from the left panel to build your form
                    </p>
                  </div>
                ) : (
                  fields.map((field, index) => (
                    <Card
                      key={field.id}
                      className={`cursor-pointer transition-colors ${
                        selectedFieldId === field.id ? "ring-2 ring-primary" : ""
                      }`}
                      onClick={() => setSelectedFieldId(field.id)}
                      data-testid={`field-card-${field.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex flex-col gap-1 pt-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 cursor-grab"
                              disabled={index === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                moveField(index, "up");
                              }}
                            >
                              <GripVertical className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Label className="font-medium">{field.label}</Label>
                                {field.required && (
                                  <Badge variant="secondary" className="text-xs">Required</Badge>
                                )}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {field.type}
                              </Badge>
                            </div>
                            {field.type === "text" && (
                              <Input placeholder="Text answer" disabled />
                            )}
                            {field.type === "select" && field.options && (
                              <div className="text-sm text-muted-foreground">
                                Options: {field.options.join(", ")}
                              </div>
                            )}
                            {field.type === "checkbox" && (
                              <div className="flex items-center gap-2">
                                <input type="checkbox" disabled className="h-4 w-4" />
                                <span className="text-sm text-muted-foreground">Checkbox option</span>
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteField(field.id);
                            }}
                            data-testid={`button-delete-${field.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            {selectedField ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Field Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="field-label">Label</Label>
                    <Input
                      id="field-label"
                      value={selectedField.label}
                      onChange={(e) =>
                        updateField(selectedField.id, { label: e.target.value })
                      }
                      className="mt-2"
                      data-testid="input-field-label"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="field-required">Required</Label>
                    <Switch
                      id="field-required"
                      checked={selectedField.required}
                      onCheckedChange={(checked) =>
                        updateField(selectedField.id, { required: checked })
                      }
                      data-testid="switch-field-required"
                    />
                  </div>
                  {selectedField.type === "select" && (
                    <div>
                      <Label>Options</Label>
                      <div className="space-y-2 mt-2">
                        {selectedField.options?.map((option, idx) => (
                          <div key={idx} className="flex gap-2">
                            <Input
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...(selectedField.options || [])];
                                newOptions[idx] = e.target.value;
                                updateField(selectedField.id, { options: newOptions });
                              }}
                              data-testid={`input-option-${idx}`}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const newOptions = selectedField.options?.filter((_, i) => i !== idx);
                                updateField(selectedField.id, { options: newOptions });
                              }}
                              data-testid={`button-delete-option-${idx}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full gap-2"
                          onClick={() => {
                            const newOptions = [
                              ...(selectedField.options || []),
                              `Option ${(selectedField.options?.length || 0) + 1}`,
                            ];
                            updateField(selectedField.id, { options: newOptions });
                          }}
                          data-testid="button-add-option"
                        >
                          <Plus className="h-3 w-3" />
                          Add Option
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  Select a field to edit its settings
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
