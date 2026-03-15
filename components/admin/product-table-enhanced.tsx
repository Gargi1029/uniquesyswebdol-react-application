"use client"

import { useState } from "react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreVertical, Edit2, Trash2, Image as ImageIcon, AlertCircle, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCan, useAdminSession } from "@/hooks/use-admin-role"

interface Product {
  id: string
  categoryId: string
  name: string
  slug: string
  seriesNo: string
  description: string
  partNumberPrefix: string
  sku: string
  images: string[]
  pricingEnabled: boolean
  metaTitle?: string
  metaDescription?: string
  keywords?: string[]
  configuration: {
    wgSizes: string[]
    materials: string[]
    geometries: string[]
    finishes: string[]
    paints: string[]
  }
  createdAt: string
  updatedAt: string
}

interface ProductTableEnhancedProps {
  products: Product[]
  categories: { id: string; name: string }[]
  onEdit: (product: Product) => void
  onDelete: (productId: string) => void
  isLoading?: boolean
}

/**
 * Status Badge Component
 * Visual indicator for product pricing status
 */
function StatusBadge({ enabled }: { enabled: boolean }) {
  return (
    <div 
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap",
        enabled 
          ? "bg-black text-white border border-black" 
          : "bg-gray-200 text-gray-800 border border-gray-300"
      )}
    >
      <span className={cn(
        "w-1.5 h-1.5 rounded-full mr-1.5",
        enabled ? "bg-white" : "bg-gray-500"
      )} />
      {enabled ? "Active" : "Disabled"}
    </div>
  )
}

/**
 * Image Count Indicator
 * Visual thumbnail count with icon
 */
function ImageIndicator({ count, images }: { count: number; images: string[] }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {count > 0 ? (
        <div className="flex items-center gap-1">
          <div className="relative w-6 h-6 bg-gray-100 border border-gray-300 rounded overflow-hidden flex items-center justify-center">
            {images[0] ? (
              <img 
                src={images[0]} 
                alt="thumbnail" 
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-3 h-3 text-gray-400" />
            )}
          </div>
          <span className="font-medium text-gray-700">{count}</span>
        </div>
      ) : (
        <div className="flex items-center gap-1 text-gray-400">
          <div className="w-6 h-6 bg-gray-50 border border-dashed border-gray-300 rounded flex items-center justify-center">
            <ImageIcon className="w-3 h-3" />
          </div>
          <span>0</span>
        </div>
      )}
    </div>
  )
}

/**
 * Action Menu Component
 * Hover-reveal pattern with ellipsis menu for destructive actions
 * Role-based: Edit available to canEdit, Delete to canDelete
 */
function ActionMenu({ 
  product, 
  onEdit, 
  onDelete 
}: { 
  product: Product
  onEdit: (p: Product) => void
  onDelete: (id: string) => void
}) {
  const canEdit = useCan("canEdit")
  const canDelete = useCan("canDelete")
  const { session } = useAdminSession()

  // If no permissions at all, show disabled menu
  if (!canEdit && !canDelete) {
    return (
      <div 
        className="inline-flex items-center justify-center h-8 w-8 rounded text-gray-400 cursor-not-allowed"
        title="You don't have permission to edit or delete products"
      >
        <Lock className="w-4 h-4" />
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 w-8 p-0 rounded",
            canEdit || canDelete 
              ? "hover:bg-gray-100 cursor-pointer" 
              : "opacity-50 cursor-not-allowed"
          )}
          disabled={!canEdit && !canDelete}
        >
          <MoreVertical className="w-4 h-4 text-gray-600" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-white border border-gray-200">
        {/* Edit Option */}
        <DropdownMenuItem 
          onClick={() => canEdit && onEdit(product)}
          disabled={!canEdit}
          className={cn(
            "cursor-pointer focus:bg-gray-50",
            canEdit 
              ? "text-gray-700" 
              : "text-gray-400 opacity-60"
          )}
          title={!canEdit ? "You don't have permission to edit products" : undefined}
        >
          <Edit2 className="w-4 h-4 mr-2" />
          Edit
          {!canEdit && <Lock className="w-3 h-3 ml-auto text-gray-400" />}
        </DropdownMenuItem>

        {canDelete && canEdit && <DropdownMenuSeparator className="bg-gray-100" />}

        {/* Delete Option - Only show if canDelete */}
        {canDelete && (
          <DropdownMenuItem 
            onClick={() => {
              if (confirm("Delete this product? This action cannot be undone.")) {
                onDelete(product.id)
              }
            }}
            className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </DropdownMenuItem>
        )}

        {/* No Delete Permission Notice */}
        {!canDelete && (
          <DropdownMenuItem disabled className="text-xs text-gray-500 focus:bg-gray-50 cursor-not-allowed">
            <Lock className="w-3 h-3 mr-2" />
            Delete (admin only)
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ProductTableEnhanced({
  products,
  categories,
  onEdit,
  onDelete,
  isLoading = false
}: ProductTableEnhancedProps) {
  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || "Unknown"
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
        <span className="ml-3 text-gray-600">Loading products...</span>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-lg mb-4">
          <AlertCircle className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-gray-600 text-sm">No products found. Create your first product to get started.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50 border-b border-gray-200 hover:bg-gray-50">
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Product
            </TableHead>
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Series / SKU
            </TableHead>
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Category
            </TableHead>
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Status
            </TableHead>
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Images
            </TableHead>
            <TableHead className="h-10 px-4 py-2 text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product, idx) => (
            <TableRow 
              key={product.id}
              className={cn(
                "border-b border-gray-200 hover:bg-gray-50 transition-colors",
                idx % 2 === 0 ? "bg-white" : "bg-gray-50"
              )}
            >
              {/* Product Name */}
              <TableCell className="px-4 py-2.5 text-sm text-gray-800 font-medium">
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-900">{product.name}</span>
                  <span className="text-xs text-gray-500 mt-0.5">{product.partNumberPrefix || "—"}</span>
                </div>
              </TableCell>

              {/* Series Number & SKU (Mono-spaced) */}
              <TableCell className="px-4 py-2.5 text-sm font-mono text-gray-700 whitespace-nowrap">
                <div className="flex flex-col space-y-1">
                  <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">{product.seriesNo || "—"}</code>
                  <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">{product.sku || "—"}</code>
                </div>
              </TableCell>

              {/* Category */}
              <TableCell className="px-4 py-2.5 text-sm text-gray-700">
                <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                  {getCategoryName(product.categoryId)}
                </span>
              </TableCell>

              {/* Status Badge */}
              <TableCell className="px-4 py-2.5">
                <StatusBadge enabled={product.pricingEnabled} />
              </TableCell>

              {/* Image Count */}
              <TableCell className="px-4 py-2.5">
                <ImageIndicator count={product.images.length} images={product.images} />
              </TableCell>

              {/* Actions */}
              <TableCell className="px-4 py-2.5">
                <ActionMenu 
                  product={product}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
