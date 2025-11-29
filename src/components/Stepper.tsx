import './Stepper.css'

interface Step {
  id: string
  label: string
  completed: boolean
  active: boolean
}

interface StepperProps {
  steps: Step[]
}

export default function Stepper({ steps }: StepperProps) {
  return (
    <div className="stepper">
      {steps.map((step, index) => (
        <div key={step.id} className="stepper-item">
          <div className="stepper-line-container">
            {index > 0 && (
              <div
                className={`stepper-line ${
                  steps[index - 1].completed ? 'completed' : ''
                }`}
              />
            )}
            <div
              className={`stepper-circle ${
                step.completed ? 'completed' : step.active ? 'active' : ''
              }`}
            >
              {step.completed ? '✓' : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`stepper-line ${
                  step.completed ? 'completed' : ''
                }`}
              />
            )}
          </div>
          <div className="stepper-label">{step.label}</div>
        </div>
      ))}
    </div>
  )
}

