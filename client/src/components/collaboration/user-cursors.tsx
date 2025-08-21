import { useWorkflowStore } from '@/store/workflow-store';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserCursors() {
  const { collaborators, canvasZoom, canvasOffset } = useWorkflowStore();

  return (
    <div className="absolute inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {collaborators
          .filter(user => user.cursor)
          .map(user => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="absolute"
              style={{
                left: (user.cursor!.x - canvasOffset.x) * canvasZoom,
                top: (user.cursor!.y - canvasOffset.y) * canvasZoom,
                transform: `scale(${canvasZoom})`,
                transformOrigin: 'top left',
              }}
              data-testid={`cursor-${user.id}`}
            >
              {/* Cursor pointer */}
              <div className="relative">
                <svg 
                  width="20" 
                  height="20" 
                  viewBox="0 0 20 20" 
                  className="drop-shadow-lg"
                >
                  <path
                    d="M0 0l20 7.5-7.5 2.5-2.5 7.5L0 0z"
                    fill="#6366F1"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                </svg>
                
                {/* User name label */}
                <div 
                  className="absolute top-5 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-md whitespace-nowrap shadow-lg"
                  style={{ transform: `scale(${1/canvasZoom})` }}
                >
                  {user.name}
                </div>
              </div>
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}