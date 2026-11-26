'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function StudentAdmissionForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', dob: '', gender: 'Male', bloodGroup: 'A+', aadhaar: '',
    admissionNo: 'ADM/2026/' + Math.floor(100 + Math.random() * 900), classId: '10-A', rollNo: '', academicYear: '2025-26',
    fatherName: '', motherName: '', email: '', phone: '',
    address: '', city: '', state: '', pincode: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step === 1 && (!formData.firstName || !formData.lastName || !formData.dob)) {
      toast.error('Please fill in the required fields (First Name, Last Name, Date of Birth)');
      return;
    }
    if (step === 2 && !formData.rollNo) {
      toast.error('Please enter the Roll Number');
      return;
    }
    if (step === 3 && (!formData.fatherName || !formData.email || !formData.phone)) {
      toast.error('Please fill in parent details and contacts');
      return;
    }
    if (step === 4 && (!formData.address || !formData.city || !formData.pincode)) {
      toast.error('Please fill in the address fields');
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Student ${formData.firstName} ${formData.lastName} admitted successfully under ${formData.admissionNo}!`);
    router.push('/dashboard/students');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/students">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4 mr-2" /> Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">New Student Admission</h1>
          <p className="text-muted-foreground">Admit a new student to the institution database</p>
        </div>
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between items-center bg-muted/40 p-4 rounded-xl border">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`size-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                step === i
                  ? 'bg-primary text-primary-foreground'
                  : step > i
                  ? 'bg-emerald-500 text-white'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {step > i ? <Check className="size-4" /> : i}
            </div>
            {i < 5 && <div className="h-px w-8 bg-border hidden sm:block" />}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Step 1: Personal Information'}
            {step === 2 && 'Step 2: Academic Information'}
            {step === 3 && 'Step 3: Guardian Information'}
            {step === 4 && 'Step 4: Address & Contact Details'}
            {step === 5 && 'Step 5: Review details'}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'Enter details exactly as they appear on official identity documents'}
            {step === 2 && 'Assign the student to their respective class, section, and roll number'}
            {step === 3 && 'Primary parents and emergency contact details'}
            {step === 4 && 'Residential addresses and contact info'}
            {step === 5 && 'Verify details before saving to institution records'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    placeholder="e.g. Ananya"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    placeholder="e.g. Sharma"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="dob">Date of Birth *</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => handleChange('dob', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <Input
                    id="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={(e) => handleChange('bloodGroup', e.target.value)}
                    placeholder="e.g. A+"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="aadhaar">Aadhaar Card Number</Label>
                  <Input
                    id="aadhaar"
                    value={formData.aadhaar}
                    onChange={(e) => handleChange('aadhaar', e.target.value)}
                    placeholder="e.g. 1234 5678 9012"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admissionNo">Admission Number</Label>
                  <Input id="admissionNo" value={formData.admissionNo} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="classId">Class & Section</Label>
                  <select
                    id="classId"
                    value={formData.classId}
                    onChange={(e) => handleChange('classId', e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option>10-A</option>
                    <option>10-B</option>
                    <option>9-A</option>
                    <option>9-B</option>
                    <option>8-A</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="rollNo">Roll Number *</Label>
                  <Input
                    id="rollNo"
                    value={formData.rollNo}
                    onChange={(e) => handleChange('rollNo', e.target.value)}
                    placeholder="e.g. 10A18"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="academicYear">Academic Year</Label>
                  <Input id="academicYear" value={formData.academicYear} disabled />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fatherName">Father's / Guardian's Name *</Label>
                  <Input
                    id="fatherName"
                    value={formData.fatherName}
                    onChange={(e) => handleChange('fatherName', e.target.value)}
                    placeholder="e.g. Rajesh Sharma"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="motherName">Mother's Name</Label>
                  <Input
                    id="motherName"
                    value={formData.motherName}
                    onChange={(e) => handleChange('motherName', e.target.value)}
                    placeholder="e.g. Geeta Sharma"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Guardian's Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="e.g. parent@email.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Guardian's Phone *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="address">Residential Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="e.g. House No 12, Sector 4"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    placeholder="Mumbai"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    placeholder="Maharashtra"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input
                    id="pincode"
                    value={formData.pincode}
                    onChange={(e) => handleChange('pincode', e.target.value)}
                    placeholder="400001"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4 border rounded-xl p-4 bg-muted/20">
              <div className="flex justify-between items-center border-b pb-2 mb-2">
                <span className="font-bold text-sm text-primary">Student Profile Summary</span>
                <Badge variant="outline">{formData.admissionNo}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs">Full Name</span>
                  <span className="font-semibold">{formData.firstName} {formData.lastName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Class & Section</span>
                  <span className="font-semibold">{formData.classId} (Roll No: {formData.rollNo})</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Date of Birth</span>
                  <span>{formData.dob}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Gender</span>
                  <span>{formData.gender}</span>
                </div>
                <div className="col-span-2 border-t pt-2 mt-2">
                  <span className="text-muted-foreground block text-xs">Parent & Guardians</span>
                  <span className="font-semibold">{formData.fatherName} (Father)</span>
                  <p className="text-xs text-muted-foreground">Phone: {formData.phone} · Email: {formData.email}</p>
                </div>
                <div className="col-span-2 border-t pt-2">
                  <span className="text-muted-foreground block text-xs">Address</span>
                  <p>{formData.address}, {formData.city}, {formData.state} - {formData.pincode}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6 bg-muted/10">
          {step > 1 ? (
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <Button onClick={handleNext} className="gap-1.5">
              Next <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
              Admit Student <Sparkles className="size-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
