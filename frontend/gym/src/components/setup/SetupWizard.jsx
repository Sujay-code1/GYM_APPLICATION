import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SETUP_STEPS = [
  {
    id: 'gym-details',
    title: 'Gym Details',
    description: 'Configure your gym\'s basic information'
  },
  {
    id: 'trainers',
    title: 'Add Trainers',
    description: 'Add your gym\'s trainers'
  },
  {
    id: 'classes',
    title: 'Class Types',
    description: 'Set up the types of classes you offer'
  },
  {
    id: 'schedule',
    title: 'Schedule Template',
    description: 'Create your default class schedule'
  }
];

const SetupWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    gymDetails: {
      description: '',
      openingHours: '',
      contactPhone: '',
      address: '',
    },
    trainers: [],
    classTypes: [],
    scheduleTemplate: []
  });

  const handleNext = () => {
    if (currentStep < SETUP_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Final step completed - save all data and redirect to dashboard
      handleSetupComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    const confirmSkip = window.confirm(
      'Are you sure you want to skip the setup? You can complete it later from the dashboard settings.'
    );
    if (confirmSkip) {
      navigate('/dashboard');
    }
  };

  const handleSetupComplete = async () => {
    try {
      // Save setup data to backend
      const response = await fetch('http://localhost:5000/api/gym/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to save setup data');
      }

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Setup save failed:', error);
      // Handle error (show error message to user)
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <GymDetailsStep formData={formData} setFormData={setFormData} />;
      case 1:
        return <TrainersStep formData={formData} setFormData={setFormData} />;
      case 2:
        return <ClassTypesStep formData={formData} setFormData={setFormData} />;
      case 3:
        return <ScheduleStep formData={formData} setFormData={setFormData} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="max-w-3xl mx-auto">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {SETUP_STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-full
                  ${index <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}
                `}>
                  {index + 1}
                </div>
                {index < SETUP_STEPS.length - 1 && (
                  <div className={`
                    w-24 h-1 mx-2
                    ${index < currentStep ? 'bg-blue-600' : 'bg-gray-200'}
                  `} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-2xl font-bold mb-2">
            {SETUP_STEPS[currentStep].title}
          </h2>
          <p className="text-gray-600 mb-6">
            {SETUP_STEPS[currentStep].description}
          </p>
          {renderStepContent()}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className={`
              px-4 py-2 rounded-md
              ${currentStep === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-white text-blue-600 hover:bg-gray-50 border border-blue-600'}
            `}
          >
            Back
          </button>
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Skip for now
          </button>
          <button
            onClick={handleNext}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {currentStep === SETUP_STEPS.length - 1 ? 'Complete Setup' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Step components (to be moved to separate files)
const GymDetailsStep = ({ formData, setFormData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      gymDetails: {
        ...prev.gymDetails,
        [name]: value
      }
    }));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          name="description"
          value={formData.gymDetails.description}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Tell us about your gym..."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Opening Hours</label>
        <input
          type="text"
          name="openingHours"
          value={formData.gymDetails.openingHours}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="e.g., Mon-Fri: 6am-10pm, Sat-Sun: 8am-8pm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Contact Phone</label>
        <input
          type="tel"
          name="contactPhone"
          value={formData.gymDetails.contactPhone}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Your gym's contact number"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Address</label>
        <textarea
          name="address"
          value={formData.gymDetails.address}
          onChange={handleChange}
          rows={2}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Your gym's full address"
        />
      </div>
    </div>
  );
};

const TrainersStep = ({ formData, setFormData }) => {
  const [trainerInput, setTrainerInput] = useState({
    name: '',
    specialization: '',
    contact: ''
  });

  const handleAddTrainer = () => {
    if (trainerInput.name && trainerInput.specialization) {
      setFormData(prev => ({
        ...prev,
        trainers: [...prev.trainers, { ...trainerInput, id: Date.now() }]
      }));
      setTrainerInput({ name: '', specialization: '', contact: '' });
    }
  };

  const handleRemoveTrainer = (trainerId) => {
    setFormData(prev => ({
      ...prev,
      trainers: prev.trainers.filter(trainer => trainer.id !== trainerId)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <input
          type="text"
          value={trainerInput.name}
          onChange={(e) => setTrainerInput(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Trainer Name"
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
        <input
          type="text"
          value={trainerInput.specialization}
          onChange={(e) => setTrainerInput(prev => ({ ...prev, specialization: e.target.value }))}
          placeholder="Specialization"
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
        <button
          onClick={handleAddTrainer}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add Trainer
        </button>
      </div>

      <div className="space-y-2">
        {formData.trainers.map(trainer => (
          <div key={trainer.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
            <div>
              <p className="font-medium">{trainer.name}</p>
              <p className="text-sm text-gray-600">{trainer.specialization}</p>
            </div>
            <button
              onClick={() => handleRemoveTrainer(trainer.id)}
              className="text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ClassTypesStep = ({ formData, setFormData }) => {
  const [classInput, setClassInput] = useState({
    name: '',
    description: '',
    duration: ''
  });

  const handleAddClass = () => {
    if (classInput.name && classInput.duration) {
      setFormData(prev => ({
        ...prev,
        classTypes: [...prev.classTypes, { ...classInput, id: Date.now() }]
      }));
      setClassInput({ name: '', description: '', duration: '' });
    }
  };

  const handleRemoveClass = (classId) => {
    setFormData(prev => ({
      ...prev,
      classTypes: prev.classTypes.filter(classType => classType.id !== classId)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <input
          type="text"
          value={classInput.name}
          onChange={(e) => setClassInput(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Class Name"
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
        <input
          type="text"
          value={classInput.duration}
          onChange={(e) => setClassInput(prev => ({ ...prev, duration: e.target.value }))}
          placeholder="Duration (minutes)"
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
        <button
          onClick={handleAddClass}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add Class Type
        </button>
      </div>

      <div className="space-y-2">
        {formData.classTypes.map(classType => (
          <div key={classType.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
            <div>
              <p className="font-medium">{classType.name}</p>
              <p className="text-sm text-gray-600">{classType.duration} minutes</p>
            </div>
            <button
              onClick={() => handleRemoveClass(classType.id)}
              className="text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ScheduleStep = ({ formData, setFormData }) => {
  // Simplified schedule template - can be expanded based on requirements
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

  const handleScheduleChange = (day, time, value) => {
    setFormData(prev => ({
      ...prev,
      scheduleTemplate: [
        ...prev.scheduleTemplate.filter(s => !(s.day === day && s.time === time)),
        ...(value ? [{ day, time, classType: value }] : [])
      ]
    }));
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th className="px-3 py-2 bg-gray-50">Time</th>
            {days.map(day => (
              <th key={day} className="px-3 py-2 bg-gray-50">{day}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {timeSlots.map(time => (
            <tr key={time}>
              <td className="px-3 py-2 whitespace-nowrap">{time}</td>
              {days.map(day => (
                <td key={`${day}-${time}`} className="px-3 py-2">
                  <select
                    value={formData.scheduleTemplate.find(s => s.day === day && s.time === time)?.classType || ''}
                    onChange={(e) => handleScheduleChange(day, time, e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="">No Class</option>
                    {formData.classTypes.map(classType => (
                      <option key={classType.id} value={classType.id}>
                        {classType.name}
                      </option>
                    ))}
                  </select>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SetupWizard;