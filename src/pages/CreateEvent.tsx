import ContentDomainMapping, { useContentDomain } from '@/components/domains/ContentDomainMapping';
import { getDomainAdmin } from '@/lib/domainStorage';
import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Event } from "@/types/event";
import EventDetailsStep from "@/components/events/EventDetailsStep";
import EventStagesStep from "@/components/events/EventStagesStep";
import EventReviewStep from "@/components/events/EventReviewStep";
import { triggerCommunication, triggerSummary } from "@/lib/messaging";
import { getEvent, getEvents, saveEvents } from '@/lib/eventStorage';
import { canManageEvent } from '@/lib/eventRegistrationRules';

const CreateEvent = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const university = useLocation().pathname.startsWith('/university/');
  const base = university ? '/university/events' : '/events';
  const scope = university ? getDomainAdmin().universityId : undefined;
  const domainMapping = useContentDomain('event', id, university ? scope || '__unassigned__' : undefined);
  const existing = id ? getEvent(id) : undefined;
  const permitted = (!university || Boolean(scope)) && (!id || Boolean(existing && canManageEvent(existing, university, scope)));

  const [currentStep, setCurrentStep] = useState(1);
  const [eventData, setEventData] = useState<Partial<Event>>({
    status: "draft",
    categoryTags: [],
    skills: [],
    isPopular: false,
    mode: "online",
    stages: [],
    eligibility: {
      type: "everyone",
      genderRestriction: "all",
    },
    registrationSettings: {
      approval: "auto",
      enableWaitlist: false,
    },
  });

  useEffect(() => {
    if (id && permitted) {
      const event = getEvent(id);
      if (event) setEventData(event);
    }
  }, [id, permitted]);

  const steps = [
    { number: 1, title: "Event Details", component: EventDetailsStep },
    { number: 2, title: "Add Stages", component: EventStagesStep },
    { number: 3, title: "Review & Publish", component: EventReviewStep },
  ];

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const persistEvent = (status: 'draft' | 'active') => {
    if (!permitted) return;
    const mappingError = domainMapping.error();
    if (mappingError) { toast({ title: mappingError, variant: 'destructive' }); return; }
    const events = getEvents();
    const stored = events.find(event => event.id === (id || eventData.id));
    const now = new Date().toISOString();
    const saved = {
      ...eventData,
      universityId: domainMapping.value.universityId,
      id: stored?.id || `event-${crypto.randomUUID()}`,
      qrEnabled: stored ? stored.qrEnabled : true,
      status,
      publishedAt: status === 'active' ? stored?.publishedAt || now : stored?.publishedAt,
      updatedAt: now,
      createdAt: stored?.createdAt || now,
      createdBy: "admin",
    } as Event;
    saveEvents(stored ? events.map(event => event.id === saved.id ? saved : event) : [...events, saved]);
    domainMapping.save(saved.id);
    setEventData(saved);
    return saved;
  };

  const handleSaveDraft = () => {
    if (!persistEvent('draft')) return;
    toast({
      title: "Draft saved",
      description: "Your event has been saved as draft.",
    });
  };

  const handlePublish = () => {
    const publishedEvent = persistEvent('active');
    if (!publishedEvent) return;
    const dispatched = triggerCommunication(
      isEditMode ? 'event_updated' : 'event_published',
      {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        event_name: publishedEvent.title,
        event_date: [publishedEvent.eventDate, publishedEvent.eventTime]
          .filter(Boolean)
          .join(' '),
      },
    );
    toast({
      title: isEditMode ? "Event updated" : "Event published",
      description: `Your event is now live and visible to learners. ${triggerSummary(dispatched)}.`,
    });
    navigate(base);
  };

  const CurrentStepComponent = steps[currentStep - 1].component;

  if (!permitted) return <div className="container mx-auto space-y-4 p-6"><p>This event is not available.</p><Button onClick={() => navigate(base)}>Back to Events</Button></div>;

  return (
    <div className="min-h-screen bg-background-secondary">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(base)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {isEditMode ? "Edit Event" : "Create New Event"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isEditMode ? "Update your event details" : "Set up your event in 3 simple steps"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-card border-b">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                      currentStep > step.number
                        ? "bg-primary text-primary-foreground"
                        : currentStep === step.number
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {currentStep > step.number ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium mt-2 ${
                      currentStep >= step.number
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 mx-4 ${
                      currentStep > step.number ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-5xl mx-auto">
          <CardContent className="p-8">
            {currentStep === 1 && <div className="mb-6"><ContentDomainMapping value={domainMapping.value} onChange={domainMapping.onChange} selectUniversity={!university} /></div>}
            <CurrentStepComponent
              eventData={eventData}
              setEventData={setEventData}
              onNext={handleNext}
              onBack={handleBack}
              onSaveDraft={handleSaveDraft}
              onPublish={handlePublish}
              isEditMode={isEditMode}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateEvent;
