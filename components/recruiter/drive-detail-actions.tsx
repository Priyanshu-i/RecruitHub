'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { RotateCcwIcon, Trash2Icon, XCircleIcon } from 'lucide-react'
import { deleteDriveAction, setDriveStatusAction } from '@/actions/drives'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { DriveFormDialog, type DriveDefaults } from './drive-form-dialog'
import type { DriveStatus } from '@/lib/db/schema'

export function DriveDetailActions({
  drive,
  redirectTo,
}: {
  drive: DriveDefaults & { status: DriveStatus }
  redirectTo: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  function changeStatus(status: DriveStatus) {
    startTransition(async () => {
      const result = await setDriveStatusAction(drive.id, status)
      if (result.ok) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteDriveAction(drive.id)
      if (result.ok) {
        toast.success(result.message)
        setConfirmOpen(false)
        router.push(redirectTo)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DriveFormDialog drive={drive} />

      {drive.status === 'OPEN' ? (
        <Button variant="outline" size="sm" onClick={() => changeStatus('CLOSED')} disabled={pending}>
          {pending ? <Spinner /> : <XCircleIcon data-icon="inline-start" />}
          Close drive
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => changeStatus('OPEN')} disabled={pending}>
          {pending ? <Spinner /> : <RotateCcwIcon data-icon="inline-start" />}
          Reopen drive
        </Button>
      )}

      <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)} disabled={pending}>
        <Trash2Icon data-icon="inline-start" />
        Delete
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this drive?</DialogTitle>
            <DialogDescription>
              “{drive.title}” and every application submitted to it will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={remove} disabled={pending}>
              {pending ? <Spinner /> : null}
              Delete drive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
