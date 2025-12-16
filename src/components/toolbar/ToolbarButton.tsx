/**
 * ToolbarButton Component
 * 
 * Reusable button for the toolbar with tooltip support.
 */

import clsx from 'clsx';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

export type ToolbarButtonProps = {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  active?: boolean;
};

export function ToolbarButton({ 
  onClick, 
  title, 
  children, 
  disabled, 
  variant = 'default', 
  active 
}: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          disabled={disabled}
          className={clsx(
            "p-2 rounded-md transition-colors",
            disabled && "opacity-40 cursor-not-allowed",
            active && "bg-blue-600/30 text-blue-400",
            !disabled && !active && variant === 'default' && "text-zinc-400 hover:text-white hover:bg-zinc-700/50",
            !disabled && !active && variant === 'danger' && "text-zinc-400 hover:text-red-400 hover:bg-red-900/30"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {title}
      </TooltipContent>
    </Tooltip>
  );
}
