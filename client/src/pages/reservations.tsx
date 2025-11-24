import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertReservationSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { AlertCircle, CheckCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Extend the reservation schema with additional validations
const reservationFormSchema = insertReservationSchema.extend({
  name: z.string().min(2, { message: "Name must be at least 2 characters long" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  phone: z.string().min(10, { message: "Please enter a valid phone number" }),
  guests: z.number().min(1, { message: "Please select number of guests" }).max(20, { message: "For larger groups, please contact us directly" }),
  date: z.string().refine((val) => {
    const selectedDate = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  }, { message: "Reservation date must be today or in the future" }),
  time: z.string().min(1, { message: "Please select a time" }),
  specialRequests: z.string().optional(),
});

// Combined schema for the form with date and time separate
const formSchema = z.object({
  name: reservationFormSchema.shape.name,
  email: reservationFormSchema.shape.email,
  phone: reservationFormSchema.shape.phone,
  guests: reservationFormSchema.shape.guests,
  date: z.string().min(1, { message: "Please select a date" }),
  time: z.string().min(1, { message: "Please select a time" }),
  specialRequests: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const Reservations = () => {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      guests: undefined,
      date: "",
      time: "",
      specialRequests: "",
    },
  });

  // Mutation for submitting the reservation
  const reservationMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      // Combine date and time for the API
      const combinedDateTime = new Date(`${data.date}T${data.time}`);
      
      // Make sure we have valid data with all required fields, strictly following schema
      // The schema in shared/schema.ts expects exactly these fields and types:
      // name: string, email: string, phone: string, guests: number, date: Date,
      // specialRequests: string | null, status: string
      const reservationData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        guests: Number(data.guests), // Ensure guests is a number
        date: combinedDateTime.toISOString(),
        // If specialRequests is empty string, make it null to match schema
        specialRequests: data.specialRequests && data.specialRequests.trim() ? data.specialRequests : null,
        // Status must be included and match the schema expectation
        status: "pending"
      };
      
      console.log("Submitting reservation:", reservationData);
      return apiRequest("POST", "/api/reservations", reservationData);
    },
    onSuccess: () => {
      setIsSubmitted(true);
      form.reset();
      toast({
        title: "Reservation submitted",
        description: "Your reservation request has been received.",
      });
    },
    onError: (error) => {
      console.error("Reservation error:", error);
      toast({
        title: "Submission failed",
        description: "There was a problem submitting your reservation. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: FormValues) => {
    reservationMutation.mutate(data);
  };

  // Generate time slots for select
  const timeSlots: string[] = [];
  for (let hour = 17; hour <= 21; hour++) { // 5PM to 9PM
    timeSlots.push(`${hour}:00`);
    timeSlots.push(`${hour}:30`);
  }

  return (
    <section className="py-12 bg-[#F8F5F2]">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Make a Reservation
            </h2>
            <p className="text-gray-700">
              Reserve your table for a memorable dining experience.
            </p>
          </div>
          
          {isSubmitted ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
                    <CheckCircle className="h-12 w-12 text-green-600" />
                  </div>
                  <h3 
                    className="text-2xl font-bold mb-2"
                    style={{ fontFamily: "Playfair Display, serif" }}
                  >
                    Reservation Received!
                  </h3>
                  <p className="text-gray-700 mb-6">
                    Thank you for your reservation request. We will confirm your reservation shortly via email or phone.
                  </p>
                  <Button
                    onClick={() => setIsSubmitted(false)}
                    className="bg-[#8B4513] hover:bg-[#A05C2C]"
                  >
                    Make Another Reservation
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white p-6 md:p-8 rounded-lg shadow-sm">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="john@example.com" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input 
                              type="tel" 
                              placeholder="(123) 456-7890" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="guests"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Number of Guests</FormLabel>
                          <Select
                            onValueChange={(value) => field.onChange(parseInt(value))}
                            defaultValue={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                                <SelectItem key={num} value={num.toString()}>
                                  {num} {num === 1 ? 'person' : 'people'}
                                </SelectItem>
                              ))}
                              <SelectItem value="9">9+ people (large group)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input 
                              type="date" 
                              min={new Date().toISOString().split('T')[0]}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a time" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {timeSlots.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: 'numeric',
                                    hour12: true
                                  })}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="specialRequests"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Requests</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any special requests or occasions?" 
                            className="resize-none" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Alert className="bg-[#F8F5F2]">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Please Note</AlertTitle>
                    <AlertDescription>
                      Reservations are subject to availability. We will confirm your reservation via email or phone.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="pt-4">
                    <Button 
                      type="submit" 
                      className="w-full bg-[#8B4513] hover:bg-[#A05C2C]"
                      disabled={reservationMutation.isPending}
                    >
                      {reservationMutation.isPending ? (
                        <>
                          <span className="animate-spin mr-2">⧗</span>
                          Submitting...
                        </>
                      ) : "Confirm Reservation"}
                    </Button>
                  </div>
                </form>
              </Form>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
};

export default Reservations;
