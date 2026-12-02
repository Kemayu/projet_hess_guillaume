import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { PollutionPayload, PollutionDeclaration } from '../../../../core/models/pollution-declaration.model';
import { HighlightPollutionDirective } from '../../../../shared/directives/highlight-pollution.directive';
import { PollutionLevelPipe } from '../../../../shared/pipes/pollution-level.pipe';

@Component({
  selector: 'app-pollution-form',
  standalone: true,
  imports: [ReactiveFormsModule, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './pollution-form.component.html',
  styleUrl: './pollution-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PollutionFormComponent implements OnInit {
  @Input() initialValue: PollutionDeclaration | null = null;
  @Input() title = 'Formulaire Nouvelle déclaration';
  @Input() submitLabel = 'Déclarer';
  // En modification, le formulaire garde les valeurs enregistrées au lieu de se vider
  @Input() resetAfterSubmit = true;
  private readonly pollutionTypes = ['Plastique', 'Chimique', 'Dépôt sauvage', 'Eau', 'Air', 'Autre'];
  private readonly formBuilder = inject(FormBuilder);

  private readonly numberValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return null;
    }

    return Number.isFinite(Number(control.value)) ? null : { number: true };
  };

  private readonly dateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    return Number.isNaN(Date.parse(control.value)) ? { date: true } : null;
  };

  private readonly imageUrlValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    const value = control.value;

    // Le champ reste facultatif
    if (!value) {
      return null;
    }

    const imageUrlRegex =
      /^https?:\/\/[^\s?#]+\.(?:jpe?g|png|gif|webp|svg|bmp|avif)(?:[?#][^\s]*)?$/i;

    return imageUrlRegex.test(value)
      ? null
      : { imageUrl: true };
  };
    

  readonly form = this.formBuilder.group({
    title: ['', Validators.required],
    type: ['', Validators.required],
    description: ['', Validators.required],
    observationDate: [
      '',
      [Validators.required, this.dateValidator]
    ],
    location: ['', Validators.required],

    latitude: [
      null as number | null,
      [
        Validators.required,
        this.numberValidator,
        Validators.min(-90),
        Validators.max(90)
      ]
    ],

    longitude: [
      null as number | null,
      [
        Validators.required,
        this.numberValidator,
        Validators.min(-180),
        Validators.max(180)
      ]
    ],

    dangerIndex: [
      null as number | null,
      [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+$/)
      ]
    ],

    photoUrl: ['', this.imageUrlValidator]
  });

  @Output() submitted = new EventEmitter<PollutionPayload>();

  ngOnInit(): void {
    if (this.initialValue) {
      this.form.patchValue(this.initialValue);
    }
  }

  get types(): string[] {
    return this.pollutionTypes;
  }

  get titleControl() { return this.form.controls.title; }
  get typeControl() { return this.form.controls.type; }
  get descriptionControl() { return this.form.controls.description; }
  get observationDateControl() { return this.form.controls.observationDate; }
  get locationControl() { return this.form.controls.location; }
  get latitudeControl() { return this.form.controls.latitude; }
  get longitudeControl() { return this.form.controls.longitude; }
  get dangerIndexControl() { return this.form.controls.dangerIndex; }
  get photoUrlControl() { return this.form.controls.photoUrl; }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue() as {
      title: string;
      type: string;
      description: string;
      observationDate: string;
      location: string;
      latitude: number | null;
      longitude: number | null;
      dangerIndex: number | null;
      photoUrl: string | null;
    };

    this.submitted.emit({
      ...raw,
      latitude: Number(raw.latitude),
      longitude: Number(raw.longitude),
      dangerIndex: Number(raw.dangerIndex),
      photoUrl: raw.photoUrl || null
    });

    if (!this.resetAfterSubmit) {
      return;
    }

    this.form.reset({
      title: '',
      type: '',
      description: '',
      observationDate: '',
      location: '',
      latitude: null,
      longitude: null,
      dangerIndex: null,
      photoUrl: ''
    });
  }
}