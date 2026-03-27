import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router';
import { Navigation } from '../components/Navigation';
import { ChevronRight, Upload, Lightbulb, Loader2, CheckCircle2, File as FileIcon, X } from 'lucide-react';
import { Severity, Priority, Module, bugsAPI } from '../services/api';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const ReportBug: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<Severity>('Medium');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [module, setModule] = useState<Module>('Other');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    await bugsAPI.create({
      title,
      description,
      severity,
      priority,
      module,
      stepsToReproduce,
    });

    toast.success('Bug reported successfully!', {
      description: 'Your bug has been submitted for review.',
    });
    navigate('/bugs');
  } catch (error: any) {
    toast.error(error.message || 'Failed to report bug');
  } finally {
    setLoading(false);
  }
};

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setAttachments(prev => [...prev, ...droppedFiles]);
      toast.success('File(s) attached successfully!');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...selectedFiles]);
      toast.success('File(s) attached successfully!');
    }
  };

  const removeAttachment = (indexToRemove: number) => {
    setAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navigation />
      
      <main className="pt-16">
        <div className="max-w-[800px] mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-sm text-[#6C757D] mb-6"
          >
            <Link to="/dashboard" className="hover:text-[#0D6EFD] transition-colors">Dashboard</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-[#212529] font-medium">Report Bug</span>
          </motion.div>

          {/* Form Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-8 hover:shadow-md transition-shadow"
          >
            <h1 className="text-[32px] font-bold text-[#212529] mb-6">Report New Bug</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Bug Title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-sm font-semibold text-[#212529] mb-2">
                  Bug Title *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={200}
                    className="w-full h-10 px-3 pr-16 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                    placeholder="Enter a clear and descriptive bug title"
                    required
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs transition-colors ${
                    title.length > 180 ? 'text-[#DC3545]' : 'text-[#6C757D]'
                  }`}>
                    {title.length}/200
                  </span>
                </div>
              </motion.div>

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-sm font-semibold text-[#212529] mb-2">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] resize-none transition-all"
                  placeholder="Provide a detailed description of the bug, including what you expected vs. what actually happened"
                  required
                />
              </motion.div>

              {/* Severity and Priority Row */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-sm font-semibold text-[#212529] mb-2">
                    Severity *
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as Severity)}
                    className="w-full h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all hover:border-[#0D6EFD]/50"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#212529] mb-2">
                    Priority *
                  0
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all hover:border-[#0D6EFD]/50"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </motion.div>

              {/* Module */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label className="block text-sm font-semibold text-[#212529] mb-2">
                  Module *
                </label>
                <select
                  value={module}
                  onChange={(e) => setModule(e.target.value as Module)}
                  className="w-full h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all hover:border-[#0D6EFD]/50"
                >
                  <option value="Authentication">Authentication</option>
                  <option value="Dashboard">Dashboard</option>
                  <option value="Reports">Reports</option>
                  <option value="Notifications">Notifications</option>
                  <option value="User Management">User Management</option>
                  <option value="Other">Other</option>
                </select>
              </motion.div>

              {/* Steps to Reproduce */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <label className="block text-sm font-semibold text-[#212529] mb-2">
                  Steps to Reproduce <span className="text-[#6C757D] font-normal">(Optional)</span>
                </label>
                <textarea
                  value={stepsToReproduce}
                  onChange={(e) => setStepsToReproduce(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] resize-none transition-all"
                  placeholder="1. Navigate to login page&#10;2. Enter invalid credentials&#10;3. Click submit button&#10;4. Observe error"
                />
              </motion.div>

              {/* File Upload */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <label className="block text-sm font-semibold text-[#212529] mb-2">
                  Attachments <span className="text-[#6C757D] font-normal">(Optional)</span>
                </label>
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
                    dragActive 
                      ? 'border-[#0D6EFD] bg-[#E7F3FF]' 
                      : 'border-[#DEE2E6] hover:border-[#0D6EFD] hover:bg-[#F8F9FA]'
                  }`}
                >
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    multiple 
                    onChange={handleFileSelect} 
                    className="hidden" 
                  />
                  <motion.div
                    animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Upload className={`w-8 h-8 mx-auto mb-2 transition-colors ${
                      dragActive ? 'text-[#0D6EFD]' : 'text-[#6C757D]'
                    }`} />
                  </motion.div>
                  <p className="text-sm text-[#6C757D] mb-1">
                    Drag & drop files here or click to upload
                  </p>
                  <p className="text-xs text-[#6C757D]">
                    Upload screenshots, logs, or relevant files (Max 10MB)
                  </p>
                </div>

                {/* Display Selected Files */}
                {attachments.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-white border border-[#DEE2E6] rounded-md shadow-sm group">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileIcon className="w-5 h-5 text-[#0D6EFD] flex-shrink-0" />
                          <span className="text-sm text-[#212529] truncate">{file.name}</span>
                          <span className="text-xs text-[#6C757D] flex-shrink-0">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeAttachment(idx);
                          }}
                          className="p-1.5 rounded-md text-[#6C757D] hover:text-[#DC3545] hover:bg-[#DC3545]/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 outline-none"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Info Box */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-gradient-to-r from-[#E7F3FF] to-[#E7F3FF]/50 border border-[#0D6EFD]/20 rounded-lg p-4 flex gap-3"
              >
                <Lightbulb className="w-5 h-5 text-[#0D6EFD] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[#212529]">
                    <strong>Pro Tip:</strong> Include clear steps to reproduce the bug for faster resolution. 
                    Screenshots and detailed descriptions help developers identify and fix issues more quickly.
                  </p>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="flex justify-end gap-3 pt-4 border-t border-[#DEE2E6]"
              >
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="h-10 px-5 border border-[#DEE2E6] text-[#6C757D] font-medium rounded-md hover:bg-[#F8F9FA] hover:text-[#212529] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-10 px-5 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Submit Bug Report
                    </>
                  )}
                </button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
};
