import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  bgColor: string;
  icon?: LucideIcon;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, bgColor, icon: Icon, delay = 0 }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 100 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`${bgColor} text-white rounded-lg p-6 shadow-md hover:shadow-xl h-[120px] flex flex-col justify-between cursor-pointer transition-shadow relative overflow-hidden group`}
    >
      {/* Animated background effect */}
      <motion.div
        className="absolute inset-0 bg-white/10"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.6 }}
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium opacity-90">{label}</p>
          {Icon && (
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Icon className="w-5 h-5 opacity-70" />
            </motion.div>
          )}
        </div>
        <motion.p 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + 0.2, type: "spring", stiffness: 200 }}
          className="text-4xl font-bold mt-2"
        >
          {value}
        </motion.p>
      </div>
      
      {/* Hover effect line */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1 bg-white/30"
        initial={{ scaleX: 0 }}
        whileHover={{ scaleX: 1 }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
};
