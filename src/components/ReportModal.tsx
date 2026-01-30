import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/Dialog'; // Assuming you have a Dialog component or using a library
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { toast } from 'react-hot-toast';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    propertyId: string;
    userId?: string;
}

const ReportModal = ({ isOpen, onClose, propertyId, userId }: ReportModalProps) => {
    const [reason, setReason] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!userId) {
            toast.error('You must be logged in to report.');
            return;
        }
        if (!reason) {
            toast.error('Please select a reason.');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.from('reports').insert({
                reporter_id: userId,
                property_id: propertyId,
                reason,
                description,
                status: 'pending'
            });

            if (error) throw error;

            toast.success('Report submitted. Our team will investigate.');
            onClose();
        } catch (error) {
            console.error('Report error:', error);
            toast.error('Failed to submit report.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-5 h-5" /> Report Listing
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Reason</label>
                        <Select onValueChange={setReason}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a reason" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="fake_listing">Fake Listing</SelectItem>
                                <SelectItem value="wrong_info">Wrong Information</SelectItem>
                                <SelectItem value="scam">Suspected Scam</SelectItem>
                                <SelectItem value="harassment">Harassment/Bad Behavior</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Description</label>
                        <Textarea
                            placeholder="Please provide more details..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleSubmit} disabled={loading}>
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Report'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ReportModal;
