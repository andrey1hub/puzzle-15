import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import { DialogData } from '@app/models/dialog-data.system';

@Component({
  imports: [MatButtonModule, MatCardModule],
  selector: 'app-dialog',
  styleUrl: './dialog.component.scss',
  templateUrl: './dialog.component.html',
})
export class DialogComponent {

  public readonly dialogRef = inject(MatDialogRef<DialogComponent>)
  public readonly data = inject<DialogData>(MAT_DIALOG_DATA)

}
