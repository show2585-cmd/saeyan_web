import {
  Archive,
  FileBox,
  FileText,
  MessageSquareText,
  MessagesSquare,
  MonitorPlay,
  PackageCheck,
  Palette,
  PenTool,
  ScanFace,
  Shirt,
  ShoppingBag,
  Smartphone,
  Wind,
  type LucideIcon,
} from 'lucide-react'

import type { EnvironmentKey, ProcessStepKey } from '@/entities/commission'

export const processIcons: Record<ProcessStepKey, LucideIcon> = {
  inquiry: MessageSquareText,
  purchase: ShoppingBag,
  sculpt: PenTool,
  facial: ScanFace,
  dress: Shirt,
  physics: Wind,
  delivery: PackageCheck,
}

export const environmentIcons: Record<EnvironmentKey, LucideIcon> = {
  programs: MonitorPlay,
  chat: MessagesSquare,
  shader: Palette,
  physics: Wind,
  facial: Smartphone,
  files: FileBox,
  filename: FileText,
  archive: Archive,
}
