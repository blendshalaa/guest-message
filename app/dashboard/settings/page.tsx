'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface Property {
  id: string;
  name: string;
  address: string | null;
  hostVoiceSample: string;
  autoSendEnabled: boolean;
  autoSendThreshold: number;
  faqs: Faq[];
}

interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

function fetchProperties() {
  return fetch('/api/properties').then((res) => res.json());
}

function updateProperty(propertyId: string, data: Partial<Property>) {
  return fetch(`/api/properties/${propertyId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((res) => res.json());
}

function createFaq(propertyId: string, faq: Omit<Faq, 'id'>) {
  return fetch(`/api/properties/${propertyId}/faqs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(faq),
  }).then((res) => res.json());
}

function updateFaq(propertyId: string, faqId: string, faq: Partial<Faq>) {
  return fetch(`/api/properties/${propertyId}/faqs/${faqId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(faq),
  }).then((res) => res.json());
}

function deleteFaq(propertyId: string, faqId: string) {
  return fetch(`/api/properties/${propertyId}/faqs/${faqId}`, {
    method: 'DELETE',
  }).then((res) => res.json());
}

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [faqDialogOpen, setFaqDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [faqForm, setFaqForm] = useState({ category: '', question: '', answer: '' });

  const { data, isLoading } = useQuery<{ properties: Property[] }>({
    queryKey: ['properties'],
    queryFn: fetchProperties,
  });

  const updateMutation = useMutation({
    mutationFn: ({ propertyId, data }: { propertyId: string; data: Partial<Property> }) =>
      updateProperty(propertyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      toast({
        title: 'Settings saved',
        description: 'Your settings have been updated successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to save settings. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const faqCreateMutation = useMutation({
    mutationFn: ({ propertyId, faq }: { propertyId: string; faq: Omit<Faq, 'id'> }) =>
      createFaq(propertyId, faq),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setFaqDialogOpen(false);
      setFaqForm({ category: '', question: '', answer: '' });
    },
  });

  const faqUpdateMutation = useMutation({
    mutationFn: ({ propertyId, faqId, faq }: { propertyId: string; faqId: string; faq: Partial<Faq> }) =>
      updateFaq(propertyId, faqId, faq),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setFaqDialogOpen(false);
      setEditingFaq(null);
      setFaqForm({ category: '', question: '', answer: '' });
    },
  });

  const faqDeleteMutation = useMutation({
    mutationFn: ({ propertyId, faqId }: { propertyId: string; faqId: string }) =>
      deleteFaq(propertyId, faqId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });

  useEffect(() => {
    if (data?.properties && data.properties.length > 0 && !selectedProperty) {
      setSelectedProperty(data.properties[0]);
    }
  }, [data, selectedProperty]);

  const handleSaveSettings = () => {
    if (!selectedProperty) return;
    updateMutation.mutate({
      propertyId: selectedProperty.id,
      data: {
        autoSendEnabled: selectedProperty.autoSendEnabled,
        autoSendThreshold: selectedProperty.autoSendThreshold,
        hostVoiceSample: selectedProperty.hostVoiceSample,
      },
    });
  };

  const handleAddFaq = () => {
    setEditingFaq(null);
    setFaqForm({ category: '', question: '', answer: '' });
    setFaqDialogOpen(true);
  };

  const handleEditFaq = (faq: Faq) => {
    setEditingFaq(faq);
    setFaqForm({ category: faq.category, question: faq.question, answer: faq.answer });
    setFaqDialogOpen(true);
  };

  const handleSaveFaq = () => {
    if (!selectedProperty) return;
    if (editingFaq) {
      faqUpdateMutation.mutate({
        propertyId: selectedProperty.id,
        faqId: editingFaq.id,
        faq: faqForm,
      });
    } else {
      faqCreateMutation.mutate({
        propertyId: selectedProperty.id,
        faq: faqForm as Omit<Faq, 'id'>,
      });
    }
  };

  const handleDeleteFaq = (faqId: string) => {
    if (!selectedProperty) return;
    if (confirm('Are you sure you want to delete this FAQ?')) {
      faqDeleteMutation.mutate({ propertyId: selectedProperty.id, faqId });
    }
  };

  const copyEmailAddress = () => {
    if (!selectedProperty) return;
    const email = `property-${selectedProperty.id}@yourdomain.com`;
    navigator.clipboard.writeText(email);
    toast({
      title: 'Copied!',
      description: 'Email address copied to clipboard.',
    });
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!data?.properties || data.properties.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No properties found. Create one in onboarding.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const property = selectedProperty || data.properties[0];
  const forwardEmail = `property-${property.id}@yourdomain.com`;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      {/* Property Selector */}
      {data.properties.length > 1 && (
        <div className="mb-6">
          <Label className="mb-2 block">Select Property</Label>
          <select
            className="w-full p-2 border rounded"
            value={property.id}
            onChange={(e) => {
              const prop = data.properties.find((p) => p.id === e.target.value);
              if (prop) setSelectedProperty(prop);
            }}
          >
            {data.properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Auto-Send Settings */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Auto-Send Settings</CardTitle>
          <CardDescription>Configure automatic message sending</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Auto-Send</Label>
              <p className="text-sm text-muted-foreground">
                Automatically send messages with high confidence scores
              </p>
            </div>
            <Switch
              checked={property.autoSendEnabled}
              onCheckedChange={(checked) =>
                setSelectedProperty({ ...property, autoSendEnabled: checked })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Auto-Send Confidence Threshold: {property.autoSendThreshold}%</Label>
            <input
              type="range"
              min="0"
              max="100"
              value={property.autoSendThreshold}
              onChange={(e) =>
                setSelectedProperty({
                  ...property,
                  autoSendThreshold: parseInt(e.target.value),
                })
              }
              className="w-full"
            />
            <p className="text-sm text-muted-foreground">
              Messages with confidence scores above this threshold will be sent automatically
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Forward Email */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Forward Email Address</CardTitle>
          <CardDescription>Forward guest messages to this address</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input value={forwardEmail} readOnly className="font-mono" />
            <Button onClick={copyEmailAddress} variant="outline">
              Copy
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Set up email forwarding in your Airbnb account to forward messages to this address
          </p>
        </CardContent>
      </Card>

      {/* Host Voice Sample */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Host Voice Sample</CardTitle>
          <CardDescription>Edit your communication style examples</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={property.hostVoiceSample}
            onChange={(e) =>
              setSelectedProperty({ ...property, hostVoiceSample: e.target.value })
            }
            rows={8}
            placeholder="Paste example messages you've sent to guests..."
          />
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>FAQs</CardTitle>
              <CardDescription>Manage frequently asked questions</CardDescription>
            </div>
            <Button onClick={handleAddFaq}>Add FAQ</Button>
          </div>
        </CardHeader>
        <CardContent>
          {property.faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No FAQs yet. Add your first FAQ to help the AI answer common questions.
            </p>
          ) : (
            <div className="space-y-4">
              {property.faqs.map((faq) => (
                <div key={faq.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="secondary">{faq.category}</Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditFaq(faq)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteFaq(faq.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  <p className="font-medium mb-1">{faq.question}</p>
                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button
        onClick={handleSaveSettings}
        disabled={updateMutation.isPending}
        size="lg"
        className="w-full"
      >
        {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
      </Button>

      {/* FAQ Dialog */}
      <Dialog open={faqDialogOpen} onOpenChange={setFaqDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFaq ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
            <DialogDescription>
              Add a frequently asked question and its answer
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Category</Label>
              <Input
                value={faqForm.category}
                onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                placeholder="e.g., Connectivity, Check-in, Parking"
              />
            </div>
            <div>
              <Label>Question</Label>
              <Input
                value={faqForm.question}
                onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                placeholder="What's the WiFi password?"
              />
            </div>
            <div>
              <Label>Answer</Label>
              <Textarea
                value={faqForm.answer}
                onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                rows={4}
                placeholder="WiFi Name: GuestNetwork, Password: Welcome123"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFaqDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveFaq}
              disabled={faqCreateMutation.isPending || faqUpdateMutation.isPending}
            >
              {editingFaq ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
