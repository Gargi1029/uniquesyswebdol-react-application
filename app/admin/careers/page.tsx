"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Edit,
  Trash2,
  Briefcase,
  Save,
  MapPin,
  DollarSign,
  Clock
} from "lucide-react"

interface JobPosting {
  id: string
  title: string
  department: string
  location: string
  type: string // Full-time, Part-time, Contract
  salary?: string
  description: string
  requirements: string[]
  responsibilities: string[]
  status: "active" | "inactive"
  applicants: number
  createdAt: string
  updatedAt: string
}

export default function CareersPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const showMessage = useCallback((type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }, [])

  const loadJobs = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/careers")
      if (response.ok) {
        const data = await response.json()
        setJobs(data)
      }
    } catch (error) {
      showMessage("error", "Failed to load job postings")
    } finally {
      setLoading(false)
    }
  }, [showMessage])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const handleSave = async (job: JobPosting) => {
    setSaving(true)
    try {
      const isNew = !jobs.find(j => j.id === job.id)
      const response = await fetch("/api/admin/careers", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job)
      })

      if (response.ok) {
        showMessage("success", isNew ? "Job posting added successfully" : "Job posting updated successfully")
        await loadJobs()
        setEditingJob(null)
        setShowAddDialog(false)
      } else {
        showMessage("error", "Failed to save job posting")
      }
    } catch (error) {
      showMessage("error", "Failed to save job posting")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this job posting?")) return

    try {
      const response = await fetch(`/api/admin/careers?id=${id}`, {
        method: "DELETE"
      })

      if (response.ok) {
        showMessage("success", "Job posting deleted successfully")
        await loadJobs()
      } else {
        showMessage("error", "Failed to delete job posting")
      }
    } catch (error) {
      showMessage("error", "Failed to delete job posting")
    }
  }

  const toggleStatus = async (job: JobPosting) => {
    const updatedJob: JobPosting = {
      ...job,
      status: job.status === "active" ? "inactive" : "active"
    }
    await handleSave(updatedJob)
  }

  const JobEditor = ({ job, onSave, onCancel }: {
    job: JobPosting
    onSave: (job: JobPosting) => void
    onCancel: () => void
  }) => {
    const [formData, setFormData] = useState(job)
    const [newRequirement, setNewRequirement] = useState("")
    const [newResponsibility, setNewResponsibility] = useState("")

    const addItem = (field: "requirements" | "responsibilities", value: string, setter: (v: string) => void) => {
      if (value.trim()) {
        setFormData({
          ...formData,
          [field]: [...formData[field], value.trim()]
        })
        setter("")
      }
    }

    const removeItem = (field: "requirements" | "responsibilities", index: number) => {
      setFormData({
        ...formData,
        [field]: formData[field].filter((_, i) => i !== index)
      })
    }

    return (
      <div className="space-y-6">
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Senior RF Engineer"
                  required
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Input
                  id="department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="e.g., Engineering"
                  required
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Remote"
                  required
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Job Type *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="h-9 w-full rounded-md border border-border bg-white px-3 text-sm"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Salary Range</Label>
                <Input
                  id="salary"
                  value={formData.salary || ""}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  placeholder="e.g., $80k-$120k"
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Role Description</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the role..."
                rows={4}
                required
                className="text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                placeholder="Add a requirement..."
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addItem("requirements", newRequirement, setNewRequirement)
                  }
                }}
                className="h-9 text-sm"
              />
              <Button type="button" size="sm" onClick={() => addItem("requirements", newRequirement, setNewRequirement)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.requirements.map((req, index) => (
                <Badge key={index} variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {req}
                  <button
                    type="button"
                    onClick={() => removeItem("requirements", index)}
                    className="ml-2 hover:text-destructive"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Responsibilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={newResponsibility}
                onChange={(e) => setNewResponsibility(e.target.value)}
                placeholder="Add a responsibility..."
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addItem("responsibilities", newResponsibility, setNewResponsibility)
                  }
                }}
                className="h-9 text-sm"
              />
              <Button type="button" size="sm" onClick={() => addItem("responsibilities", newResponsibility, setNewResponsibility)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.responsibilities.map((resp, index) => (
                <Badge key={index} variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {resp}
                  <button
                    type="button"
                    onClick={() => removeItem("responsibilities", index)}
                    className="ml-2 hover:text-destructive"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => onSave(formData)} disabled={saving} style={{ background: '#00AEEF' }}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Job
              </>
            )}
          </Button>
        </DialogFooter>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: '#00AEEF' }} />
          <p className="text-muted-foreground">Loading job postings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Briefcase className="h-8 w-8" style={{ color: '#00AEEF' }} />
            <div>
              <h1 className="text-3xl font-bold">Careers Management</h1>
              <p className="text-muted-foreground">
                Manage job postings and view applicant counts
              </p>
            </div>
          </div>
          <Button onClick={() => setShowAddDialog(true)} style={{ background: '#00AEEF' }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Job Posting
          </Button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <Alert className={`mb-6 ${message.type === "success" ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === "success" ? "text-green-900" : "text-red-900"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {/* Jobs Table */}
      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle>Job Postings</CardTitle>
          <CardDescription>
            Toggle status to activate/deactivate job postings on the website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Status</TableHead>
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Title</TableHead>
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Department</TableHead>
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Location</TableHead>
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Type</TableHead>
                  <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Applicants</TableHead>
                  <TableHead className="px-6 py-3 text-right text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id} className="border-b border-border/60 odd:bg-muted/20 hover:bg-accent/40">
                    <TableCell className="px-6 py-4">
                    <Switch
                      checked={job.status === "active"}
                      onCheckedChange={() => toggleStatus(job)}
                      aria-label={`Set ${job.title} status`}
                      className="data-[state=checked]:bg-[#00AEEF]"
                    />
                  </TableCell>
                  <TableCell className="px-6 py-4 font-medium">{job.title}</TableCell>
                  <TableCell className="px-6 py-4">{job.department}</TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-gray-500" />
                      {job.location}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-medium">{job.type}</Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-medium">{job.applicants || 0}</Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={() => setEditingJob(job)}
                        aria-label={`Edit ${job.title}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(job.id)}
                        aria-label={`Delete ${job.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  </TableRow>
                ))}
                {jobs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No job postings yet. Click &quot;Add Job Posting&quot; to create one.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingJob} onOpenChange={() => setEditingJob(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Job Posting</DialogTitle>
            <DialogDescription>
              Make changes to the job posting details
            </DialogDescription>
          </DialogHeader>
          {editingJob && (
            <JobEditor
              job={editingJob}
              onSave={handleSave}
              onCancel={() => setEditingJob(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Job Posting</DialogTitle>
            <DialogDescription>
              Create a new job opening to advertise on your website
            </DialogDescription>
          </DialogHeader>
          <JobEditor
            job={{
              id: `job-${Date.now()}`,
              title: "",
              department: "",
              location: "",
              type: "Full-time",
              description: "",
              requirements: [],
              responsibilities: [],
              status: "active",
              applicants: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }}
            onSave={handleSave}
            onCancel={() => setShowAddDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
