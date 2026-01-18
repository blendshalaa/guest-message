'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { MessageCardSkeleton, StatsCardSkeleton } from '@/components/loading-skeleton';

interface Message {
  id: string;
  guestName: string;
  guestEmail: string | null;
  guestMessage: string;
  aiResponse: string | null;
  confidenceScore: number | null;
  status: string;
  createdAt: string;
  property: {
    id: string;
    name: string;
  };
}

interface Stats {
  pending: number;
  sentToday: number;
  avgResponseTime: number;
}

function fetchMessages() {
  return fetch('/api/messages?status=pending').then((res) => res.json());
}

function generateMessage(messageId: string) {
  return fetch('/api/messages/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messageId }),
  }).then((res) => res.json());
}

function sendMessage(messageId: string, editedResponse?: string) {
  return fetch('/api/messages/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messageId, editedResponse }),
  }).then((res) => res.json());
}

function getConfidenceBadgeVariant(confidence: number | null) {
  if (!confidence) return 'secondary';
  if (confidence >= 80) return 'default';
  if (confidence >= 50) return 'secondary';
  return 'destructive';
}

function getConfidenceLabel(confidence: number | null) {
  if (!confidence) return 'N/A';
  if (confidence >= 80) return 'High';
  if (confidence >= 50) return 'Medium';
  return 'Low';
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [editedResponse, setEditedResponse] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Poll messages every 5 seconds
  const { data, isLoading } = useQuery<{ messages: Message[]; stats: Stats }>({
    queryKey: ['messages', selectedPropertyId],
    queryFn: fetchMessages,
    refetchInterval: 5000,
  });

  const generateMutation = useMutation({
    mutationFn: generateMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast({
        title: 'Response generated',
        description: 'AI response has been generated successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to generate AI response. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const sendMutation = useMutation({
    mutationFn: ({ messageId, editedResponse }: { messageId: string; editedResponse?: string }) =>
      sendMessage(messageId, editedResponse),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setEditDialogOpen(false);
      setEditingMessage(null);
      setEditedResponse('');
      toast({
        title: 'Message sent',
        description: 'Your response has been sent to the guest.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleApproveAndSend = async (message: Message) => {
    if (!message.aiResponse) {
      // Generate first if no AI response
      await generateMutation.mutateAsync(message.id);
      // Wait a bit and refetch
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['messages'] });
      }, 1000);
      return;
    }
    await sendMutation.mutateAsync({ messageId: message.id });
  };

  const handleEditAndSend = (message: Message) => {
    setEditingMessage(message);
    setEditedResponse(message.aiResponse || '');
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingMessage) return;
    await sendMutation.mutateAsync({
      messageId: editingMessage.id,
      editedResponse: editedResponse,
    });
  };

  const handleSkip = async (messageId: string) => {
    // Skip by marking as sent without actually sending (or create a "skipped" status)
    await sendMutation.mutateAsync({ messageId });
  };

  const messages = data?.messages || [];
  const stats = data?.stats || { pending: 0, sentToday: 0, avgResponseTime: 0 };

  // Get unique properties for filter
  const properties = Array.from(
    new Set(messages.map((m) => m.property.id))
  ).map((id) => {
    const msg = messages.find((m) => m.property.id === id);
    return { id, name: msg?.property.name || '' };
  });

  const filteredMessages = selectedPropertyId
    ? messages.filter((m) => m.property.id === selectedPropertyId)
    : messages;

  return (
    <div className="container mx-auto px-4 py-4 md:py-8">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <a href="/dashboard/settings">Settings</a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href="/dashboard/analytics">Analytics</a>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pending Messages</CardDescription>
              <CardTitle className="text-3xl">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Sent Today</CardDescription>
              <CardTitle className="text-3xl">{stats.sentToday}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Avg Response Time</CardDescription>
              <CardTitle className="text-3xl">
                {stats.avgResponseTime > 0 ? `${stats.avgResponseTime}m` : 'N/A'}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Property Filter */}
        {properties.length > 1 && (
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">Filter by Property</label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedPropertyId === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPropertyId(null)}
              >
                All Properties
              </Button>
              {properties.map((prop) => (
                <Button
                  key={prop.id}
                  variant={selectedPropertyId === prop.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPropertyId(prop.id)}
                >
                  {prop.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Messages List */}
      {isLoading ? (
        <div className="space-y-4">
          <StatsCardSkeleton />
          <MessageCardSkeleton />
          <MessageCardSkeleton />
        </div>
      ) : filteredMessages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-2xl mb-2">All caught up! 🎉</p>
            <p className="text-muted-foreground">No pending messages requiring approval.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map((message) => (
            <Card key={message.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {message.guestName}
                      {message.guestEmail && (
                        <span className="text-sm font-normal text-muted-foreground ml-2">
                          {message.guestEmail}
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription>
                      {message.property.name} •{' '}
                      {new Date(message.createdAt).toLocaleString()}
                    </CardDescription>
                  </div>
                  {message.confidenceScore !== null && (
                    <Badge variant={getConfidenceBadgeVariant(message.confidenceScore)}>
                      {getConfidenceLabel(message.confidenceScore)} ({message.confidenceScore}%)
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Guest Message */}
                <div>
                  <p className="text-sm font-medium mb-2">Guest Message:</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{message.guestMessage}</p>
                  </div>
                </div>

                {/* AI Response */}
                {message.aiResponse ? (
                  <div>
                    <p className="text-sm font-medium mb-2">AI Response:</p>
                    <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
                      <p className="text-sm whitespace-pre-wrap">{message.aiResponse}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-muted p-4 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      No AI response generated yet
                    </p>
                    <Button
                      size="sm"
                      onClick={() => generateMutation.mutate(message.id)}
                      disabled={generateMutation.isPending}
                    >
                      {generateMutation.isPending ? 'Generating...' : 'Generate Response'}
                    </Button>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {message.aiResponse && (
                    <>
                      <Button
                        onClick={() => handleApproveAndSend(message)}
                        disabled={sendMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none"
                        size="sm"
                      >
                        Approve & Send
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleEditAndSend(message)}
                        size="sm"
                        className="flex-1 sm:flex-none"
                      >
                        Edit & Send
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => handleSkip(message.id)}
                    disabled={sendMutation.isPending}
                    size="sm"
                    className="flex-1 sm:flex-none"
                  >
                    Skip
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Response</DialogTitle>
            <DialogDescription>
              Edit the AI-generated response before sending to {editingMessage?.guestName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              value={editedResponse}
              onChange={(e) => setEditedResponse(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={sendMutation.isPending}>
              {sendMutation.isPending ? 'Sending...' : 'Send'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
