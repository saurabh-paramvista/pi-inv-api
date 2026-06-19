import {
    IsString,
    IsEmail,
    IsNotEmpty,
    IsOptional,
    Matches,
} from 'class-validator';

export class CreateCustomerDto {

    @IsString()
    @IsNotEmpty()
    first_name!: string;

    @IsString()
    @IsNotEmpty()
    last_name!: string;

    @IsEmail({}, { message: 'Please enter a valid email address' })
    email!: string;

    @IsOptional()
    @Matches(/^[6-9]\d{9}$/, {
        message: 'Phone number must be a valid 10-digit Indian mobile number',
    })
    phone?: string;

    @IsOptional()
    @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, {
        message: 'Invalid PAN number format',
    })
    pan_number?: string;

    @IsOptional()
    @Matches(/^\d{12}$/, {
        message: 'Aadhaar number must contain exactly 12 digits',
    })
    aadhar_number?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    city?: string;

    @IsString()
    @IsOptional()
    state?: string;

    @IsString()
    @IsOptional()
    country?: string;

    @IsString()
    @IsOptional()
    is_deleted?: boolean;

}
