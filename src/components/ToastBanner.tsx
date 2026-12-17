import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import type { OwnerSide } from '../types/wishlist'

export interface ToastMessage {
  id: number
  text: string
  tone?: 'success' | 'error'
}

export function ToastBanner({
  toast,
  side,
}: {
  toast: ToastMessage | null
  side: OwnerSide
}) {
  const isElla = side === 'ella'

  return (
    <div className="pointer-events-none fixed bottom-22 sm:bottom-6 inset-x-0 z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xl ${
              isElla
                ? toast.tone === 'error'
                  ? 'rounded-full bg-rose-600 text-white'
                  : 'rounded-full bg-[#3D1A28] text-white border border-[#FF85B3]/40'
                : toast.tone === 'error'
                  ? 'bg-[#F23A3A] text-[#0A0A0A] font-el-mono uppercase'
                  : 'bg-[#161616] text-[#E8E5DF] border border-[#F23A3A] font-el-mono uppercase tracking-wide'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isElla ? 'text-[#FF85B3]' : 'text-[#F23A3A]'
                }`}
              />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
