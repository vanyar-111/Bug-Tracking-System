import { Severity } from '../services/api';
import { motion } from 'motion/react';

interface SeverityBadgeProps {
  severity: Severity;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case 'Critical':
        return 'bg-[#DC3545] text-white';
      case 'High':
        return 'bg-[#FD7E14] text-white';
      case 'Medium':
        return 'bg-[#FFC107] text-[#212529]';
      case 'Low':
        return 'bg-[#28A745] text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getIcon = (severity: Severity) => {
    switch (severity) {
      case 'Critical':
        return '🔴';
      case 'High':
        return '🟠';
      case 'Medium':
        return '🟡';
      case 'Low':
        return '🟢';
      default:
        return '';
    }
  };

  return (
    <motion.span 
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-flex items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium shadow-sm ${getSeverityColor(severity)} cursor-default transition-shadow hover:shadow-lg`}
    >
      <span>{getIcon(severity)}</span>
      {severity}
    </motion.span>
  );
};
