'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

type Step = 1 | 2 | 3;

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Property Basics
  const [propertyName, setPropertyName] = useState('');
  const [address, setAddress] = useState('');

  // Step 2: Property Details
  const [wifiName, setWifiName] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [checkInTime, setCheckInTime] = useState('');
  const [checkInInstructions, setCheckInInstructions] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [parkingInfo, setParkingInfo] = useState('');
  const [houseRules, setHouseRules] = useState('');
  const [localRecommendations, setLocalRecommendations] = useState('');

  // Step 3: AI Voice Training
  const [hostVoiceSample, setHostVoiceSample] = useState('');

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!propertyName.trim()) {
      newErrors.propertyName = 'Property name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    // Step 2 is optional, but at least one field should be filled
    return true;
  };

  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!hostVoiceSample.trim() || hostVoiceSample.trim().length < 50) {
      newErrors.hostVoiceSample = 'Please provide at least 50 characters of example messages';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;

    if (step < 3) {
      setStep((s) => (s + 1) as Step);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setLoading(true);
    try {
      // For now, use a placeholder email. In production, get from auth
      const userId = 'demo@example.com';

      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          name: propertyName,
          address: address || undefined,
          hostVoiceSample,
          wifiName: wifiName || undefined,
          wifiPassword: wifiPassword || undefined,
          checkInTime: checkInTime || undefined,
          checkInInstructions: checkInInstructions || undefined,
          checkOutTime: checkOutTime || undefined,
          parkingInfo: parkingInfo || undefined,
          houseRules: houseRules || undefined,
          localRecommendations: localRecommendations || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create property');
      }

      toast({
        title: 'Property created!',
        description: 'Your property has been set up successfully.',
      });

      router.push('/dashboard');
    } catch (error) {
      console.error('Error creating property:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create property';
      setErrors({ submit: errorMessage });
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Set Up Your Property</h1>
        <p className="text-muted-foreground">
          Step {step} of 3: {step === 1 && 'Property Basics'}
          {step === 2 && 'Property Details'}
          {step === 3 && 'Train AI Voice'}
        </p>
        <div className="flex gap-2 mt-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded ${
                s === step ? 'bg-primary' : s < step ? 'bg-primary/50' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Property Basics</CardTitle>
            <CardDescription>Tell us about your property</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Property Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                placeholder="e.g., Cozy Downtown Apartment"
                className={errors.propertyName ? 'border-destructive' : ''}
              />
              {errors.propertyName && (
                <p className="text-sm text-destructive mt-1">{errors.propertyName}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Address (Optional)</label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Main St, City, State"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button onClick={handleNext}>Next</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
            <CardDescription>
              Fill in common information. This will automatically create FAQs for your guests.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">WiFi Name</label>
                <Input
                  value={wifiName}
                  onChange={(e) => setWifiName(e.target.value)}
                  placeholder="Network Name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">WiFi Password</label>
                <Input
                  value={wifiPassword}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="Password"
                  type="password"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Check-in Time</label>
              <Input
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                placeholder="e.g., 3:00 PM"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Check-in Instructions</label>
              <Textarea
                value={checkInInstructions}
                onChange={(e) => setCheckInInstructions(e.target.value)}
                placeholder="e.g., Use the keypad code 1234 to enter..."
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Check-out Time</label>
              <Input
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
                placeholder="e.g., 11:00 AM"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Parking Information</label>
              <Textarea
                value={parkingInfo}
                onChange={(e) => setParkingInfo(e.target.value)}
                placeholder="e.g., Free street parking available on Main St..."
                rows={2}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">House Rules</label>
              <Textarea
                value={houseRules}
                onChange={(e) => setHouseRules(e.target.value)}
                placeholder="e.g., No smoking, no parties, quiet hours after 10 PM..."
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Local Recommendations</label>
              <Textarea
                value={localRecommendations}
                onChange={(e) => setLocalRecommendations(e.target.value)}
                placeholder="e.g., Best coffee: Joe's Cafe on Main St. Great dinner spot: The Bistro..."
                rows={3}
              />
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">AI will automatically answer:</p>
              <div className="flex flex-wrap gap-2">
                {wifiName && wifiPassword && (
                  <Badge variant="secondary">What's the WiFi?</Badge>
                )}
                {checkInTime && <Badge variant="secondary">Check-in time?</Badge>}
                {parkingInfo && <Badge variant="secondary">Where to park?</Badge>}
                {houseRules && <Badge variant="secondary">House rules?</Badge>}
                {localRecommendations && <Badge variant="secondary">Local recommendations?</Badge>}
                {!wifiName && !checkInTime && !parkingInfo && !houseRules && !localRecommendations && (
                  <span className="text-sm text-muted-foreground">Fill in fields above to see preview</span>
                )}
              </div>
            </div>

            <div className="flex justify-between gap-2 pt-4">
              <Button variant="outline" onClick={handleBack}>
                Back
              </Button>
              <Button onClick={handleNext}>Next</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Train AI Voice</CardTitle>
            <CardDescription>
              Paste 2-3 example messages you've sent to guests. The AI will match your communication style.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Example Messages <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={hostVoiceSample}
                onChange={(e) => setHostVoiceSample(e.target.value)}
                placeholder={`Example:

Hi Sarah! Welcome to our cozy apartment. The key is in the lockbox - code is 1234. Let me know if you need anything!

Hi John, thanks for staying with us! Check-out is at 11 AM. Just leave the keys on the kitchen counter. Safe travels!

Hi Maria, I hope you're enjoying your stay! The WiFi password is on the fridge. Feel free to reach out if you have any questions.`}
                rows={12}
                className={errors.hostVoiceSample ? 'border-destructive' : ''}
              />
              {errors.hostVoiceSample && (
                <p className="text-sm text-destructive mt-1">{errors.hostVoiceSample}</p>
              )}
              <p className="text-sm text-muted-foreground mt-2">
                {hostVoiceSample.length} characters (minimum 50)
              </p>
            </div>

            {errors.submit && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <p className="text-sm text-destructive">{errors.submit}</p>
              </div>
            )}

            <div className="flex justify-between gap-2 pt-4">
              <Button variant="outline" onClick={handleBack} disabled={loading}>
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Creating...' : 'Complete Setup'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
