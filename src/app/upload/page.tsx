import ProtectedRoute from '@/components/ProtectedRoute';
import UploadAndTranscribe from './UploadAndTranscribe';

export default function UploadPage() {
  return (
    <ProtectedRoute>
      <UploadAndTranscribe />
    </ProtectedRoute>
  );
}