# Component Library Reference

> Quick reference for all Shadcn/ui components available in this project

## Table of Contents

1. [Form Components](#form-components)
2. [Data Display](#data-display)
3. [Feedback & Overlays](#feedback--overlays)
4. [Navigation](#navigation)
5. [Layout](#layout)
6. [Typography](#typography)
7. [Charts](#charts)

---

## Form Components

### Button

**Import:**
```typescript
import { Button } from '@/app/components/ui/button';
```

**Usage:**
```tsx
<Button>Default Button</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Ghost</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button disabled>Disabled</Button>

{/* With icon */}
<Button>
  <Plus className="mr-2 size-4" />
  Add Student
</Button>
```

**Variants:** `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`  
**Sizes:** `default`, `sm`, `lg`, `icon`

---

### Input

**Import:**
```typescript
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
```

**Usage:**
```tsx
<div>
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="you@example.com" />
</div>

{/* With icon */}
<div className="relative">
  <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
  <Input className="pl-9" placeholder="Search..." />
</div>
```

**Types:** `text`, `email`, `password`, `number`, `date`, `file`

---

### Select

**Import:**
```typescript
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
```

**Usage:**
```tsx
<Select>
  <SelectTrigger className="w-48">
    <SelectValue placeholder="Select class" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="10-a">Class 10-A</SelectItem>
    <SelectItem value="10-b">Class 10-B</SelectItem>
    <SelectItem value="10-c">Class 10-C</SelectItem>
  </SelectContent>
</Select>
```

---

### Checkbox

**Import:**
```typescript
import { Checkbox } from '@/app/components/ui/checkbox';
import { Label } from '@/app/components/ui/label';
```

**Usage:**
```tsx
<div className="flex items-center gap-2">
  <Checkbox id="terms" />
  <Label htmlFor="terms">Accept terms and conditions</Label>
</div>
```

---

### Radio Group

**Import:**
```typescript
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Label } from '@/app/components/ui/label';
```

**Usage:**
```tsx
<RadioGroup defaultValue="male">
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="male" id="male" />
    <Label htmlFor="male">Male</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="female" id="female" />
    <Label htmlFor="female">Female</Label>
  </div>
</RadioGroup>
```

---

### Textarea

**Import:**
```typescript
import { Textarea } from '@/app/components/ui/textarea';
```

**Usage:**
```tsx
<Textarea placeholder="Enter your message..." rows={4} />
```

---

### Switch

**Import:**
```typescript
import { Switch } from '@/app/components/ui/switch';
import { Label } from '@/app/components/ui/label';
```

**Usage:**
```tsx
<div className="flex items-center gap-2">
  <Switch id="notifications" />
  <Label htmlFor="notifications">Enable notifications</Label>
</div>
```

---

## Data Display

### Card

**Import:**
```typescript
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/app/components/ui/card';
```

**Usage:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Total Students</CardTitle>
    <CardDescription>Active students in the system</CardDescription>
  </CardHeader>
  <CardContent>
    <p className="text-3xl font-bold">1,248</p>
  </CardContent>
  <CardFooter>
    <p className="text-sm text-muted-foreground">+12 from last month</p>
  </CardFooter>
</Card>
```

---

### Table

**Import:**
```typescript
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
```

**Usage:**
```tsx
<Table>
  <TableCaption>List of students</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Class</TableHead>
      <TableHead>Roll No.</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {students.map((student) => (
      <TableRow key={student.id}>
        <TableCell>{student.name}</TableCell>
        <TableCell>{student.class}</TableCell>
        <TableCell>{student.rollNumber}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

---

### Badge

**Import:**
```typescript
import { Badge } from '@/app/components/ui/badge';
```

**Usage:**
```tsx
<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>

{/* Custom colors */}
<Badge className="bg-green-500">Active</Badge>
<Badge className="bg-amber-500">Pending</Badge>
```

**Variants:** `default`, `secondary`, `destructive`, `outline`

---

### Avatar

**Import:**
```typescript
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
```

**Usage:**
```tsx
<Avatar>
  <AvatarImage src="https://example.com/avatar.jpg" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>

{/* With name */}
<div className="flex items-center gap-2">
  <Avatar>
    <AvatarImage src={user.avatar} />
    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
  </Avatar>
  <div>
    <p className="font-medium">{user.name}</p>
    <p className="text-sm text-muted-foreground">{user.role}</p>
  </div>
</div>
```

---

### Progress

**Import:**
```typescript
import { Progress } from '@/app/components/ui/progress';
```

**Usage:**
```tsx
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span>Attendance</span>
    <span>85%</span>
  </div>
  <Progress value={85} />
</div>
```

---

### Skeleton

**Import:**
```typescript
import { Skeleton } from '@/app/components/ui/skeleton';
```

**Usage:**
```tsx
{/* Loading state */}
{isLoading ? (
  <div className="space-y-2">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
  </div>
) : (
  <div>{content}</div>
)}
```

---

## Feedback & Overlays

### Dialog (Modal)

**Import:**
```typescript
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/app/components/ui/dialog';
```

**Usage:**
```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

### Alert Dialog

**Import:**
```typescript
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/app/components/ui/alert-dialog';
```

**Usage:**
```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone. This will permanently delete the student record.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

---

### Toast (Sonner)

**Import:**
```typescript
import { toast } from 'sonner';
```

**Usage:**
```tsx
// In your component
const handleSave = () => {
  toast.success('Student saved successfully!');
  toast.error('Failed to save student');
  toast.info('Processing...');
  toast.warning('Please fill all required fields');
  
  // With custom options
  toast.success('Saved!', {
    description: 'Your changes have been saved',
    duration: 5000,
    action: {
      label: 'Undo',
      onClick: () => console.log('Undo'),
    },
  });
};
```

---

### Tooltip

**Import:**
```typescript
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/app/components/ui/tooltip';
```

**Usage:**
```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon">
        <Info className="size-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Additional information</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

---

### Popover

**Import:**
```typescript
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/app/components/ui/popover';
```

**Usage:**
```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Open Popover</Button>
  </PopoverTrigger>
  <PopoverContent>
    <div className="space-y-2">
      <h4 className="font-medium">Options</h4>
      <p className="text-sm text-muted-foreground">
        Select an option below
      </p>
    </div>
  </PopoverContent>
</Popover>
```

---

### Alert

**Import:**
```typescript
import { Alert, AlertDescription, AlertTitle } from '@/app/components/ui/alert';
```

**Usage:**
```tsx
<Alert>
  <AlertCircle className="size-4" />
  <AlertTitle>Heads up!</AlertTitle>
  <AlertDescription>
    You have 3 pending fee payments.
  </AlertDescription>
</Alert>

{/* Destructive variant */}
<Alert variant="destructive">
  <AlertCircle className="size-4" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Failed to load student data.
  </AlertDescription>
</Alert>
```

---

## Navigation

### Dropdown Menu

**Import:**
```typescript
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
```

**Usage:**
```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Options</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="text-destructive">
      Logout
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

### Tabs

**Import:**
```typescript
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
```

**Usage:**
```tsx
<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="attendance">Attendance</TabsTrigger>
    <TabsTrigger value="results">Results</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">
    <p>Overview content</p>
  </TabsContent>
  <TabsContent value="attendance">
    <p>Attendance content</p>
  </TabsContent>
  <TabsContent value="results">
    <p>Results content</p>
  </TabsContent>
</Tabs>
```

---

### Breadcrumb

**Import:**
```typescript
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/app/components/ui/breadcrumb';
```

**Usage:**
```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/dashboard/students">Students</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Student Profile</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

---

### Pagination

**Import:**
```typescript
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/app/components/ui/pagination';
```

**Usage:**
```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

---

## Layout

### Sidebar

**Import:**
```typescript
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from '@/app/components/ui/sidebar';
```

**Usage:** See `src/app/layouts/DashboardLayout.tsx` and `src/app/components/layout/AppSidebar.tsx` for complete example.

---

### Separator

**Import:**
```typescript
import { Separator } from '@/app/components/ui/separator';
```

**Usage:**
```tsx
<div>
  <h2>Section 1</h2>
  <Separator className="my-4" />
  <h2>Section 2</h2>
</div>

{/* Vertical separator */}
<div className="flex items-center gap-4">
  <span>Item 1</span>
  <Separator orientation="vertical" className="h-6" />
  <span>Item 2</span>
</div>
```

---

### Scroll Area

**Import:**
```typescript
import { ScrollArea } from '@/app/components/ui/scroll-area';
```

**Usage:**
```tsx
<ScrollArea className="h-96">
  <div className="space-y-2">
    {items.map((item) => (
      <div key={item.id} className="p-4 border rounded">
        {item.content}
      </div>
    ))}
  </div>
</ScrollArea>
```

---

## Typography

Use standard HTML elements with Tailwind classes:

```tsx
{/* Headings */}
<h1>Heading 1</h1> {/* Default: text-2xl, medium weight */}
<h2>Heading 2</h2> {/* Default: text-xl, medium weight */}
<h3>Heading 3</h3> {/* Default: text-lg, medium weight */}
<h4>Heading 4</h4> {/* Default: text-base, medium weight */}

{/* Override with Tailwind */}
<h1 className="text-4xl font-bold">Large Heading</h1>
<p className="text-muted-foreground">Muted text</p>
<p className="text-sm">Small text</p>

{/* Text colors */}
<p className="text-foreground">Normal text</p>
<p className="text-muted-foreground">Muted text</p>
<p className="text-destructive">Error text</p>
<p className="text-primary">Primary text</p>
```

---

## Charts

### Using Recharts

**Import:**
```typescript
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
```

**Bar Chart Example:**
```tsx
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={attendanceData}>
    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
    <XAxis dataKey="day" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="present" fill="hsl(var(--chart-1))" />
    <Bar dataKey="absent" fill="hsl(var(--chart-5))" />
  </BarChart>
</ResponsiveContainer>
```

**Line Chart Example:**
```tsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={feeData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />
    <Line type="monotone" dataKey="collected" stroke="hsl(var(--chart-2))" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
```

**Chart Colors (from theme):**
- `hsl(var(--chart-1))` - Orange
- `hsl(var(--chart-2))` - Teal
- `hsl(var(--chart-3))` - Blue
- `hsl(var(--chart-4))` - Yellow
- `hsl(var(--chart-5))` - Pink

---

## Custom Utilities

### formatINR()

```typescript
import { formatINR } from '@/lib/utils';

formatINR(45200); // "₹45,200.00"
```

### formatDate()

```typescript
import { formatDate } from '@/lib/utils';

formatDate(new Date()); // "26/05/2026"
formatDate('2026-05-26'); // "26/05/2026"
```

### formatDateTime()

```typescript
import { formatDateTime } from '@/lib/utils';

formatDateTime(new Date()); // "26/05/2026, 10:30 AM"
```

### getInitials()

```typescript
import { getInitials } from '@/lib/utils';

getInitials('John Doe'); // "JD"
getInitials('Ananya Sharma'); // "AS"
```

### cn() - Conditional Classes

```typescript
import { cn } from '@/lib/utils';

<div className={cn(
  'p-4 rounded',
  isActive && 'bg-primary text-primary-foreground',
  isDisabled && 'opacity-50 cursor-not-allowed'
)} />
```

---

## Best Practices

1. **Always use TypeScript** - Hover over components to see props
2. **Use semantic HTML** - `<Button>` instead of `<div onClick>`
3. **Accessibility first** - Include aria labels, use proper form labels
4. **Mobile responsive** - Test on mobile sizes
5. **Dark mode support** - Use theme colors (`hsl(var(--primary))`)
6. **Consistent spacing** - Use Tailwind's spacing scale (p-4, gap-2, etc.)

---

## Need More?

- Full Shadcn/ui docs: https://ui.shadcn.com/
- Radix UI docs: https://www.radix-ui.com/
- Tailwind CSS docs: https://tailwindcss.com/docs

---

**Happy Building! 🎨**
