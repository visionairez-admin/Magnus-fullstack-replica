// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import ImagesPage from './ImagesPage.jsx';
import * as imageApi from './imageApi.js';

vi.mock('./imageApi.js', async () => {
  const actual = await vi.importActual('./imageApi.js');
  return {
    ...actual,
    listImages: vi.fn(),
    uploadImage: vi.fn(),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <ImagesPage />
    </MemoryRouter>,
  );
}

describe('ImagesPage', () => {
  it('renders heading, breadcrumb, form fields, and empty list state', async () => {
    imageApi.listImages.mockResolvedValue([]);
    renderPage();

    expect(screen.getByRole('heading', { name: 'Uploading/Downloading Image' })).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('More Uploading/Downloading Image')).toBeInTheDocument();
    expect(screen.getByLabelText('Select File')).toBeInTheDocument();
    expect(screen.getByLabelText('File Name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upload' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'List Of Images' })).toBeInTheDocument();

    expect(await screen.findByText('No images uploaded yet.')).toBeVisible();
  });

  it('populates file name on selection, uploads successfully, and refreshes list', async () => {
    const user = userEvent.setup();
    const uploadedImage = {
      id: 1,
      fileName: 'Team Banner',
      originalFilename: 'banner.png',
      contentType: 'image/png',
      fileSize: 2048,
      url: '/api/v1/images/1/content',
      downloadUrl: '/api/v1/images/1/download',
    };

    imageApi.listImages
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([uploadedImage]);
    imageApi.uploadImage.mockResolvedValue(uploadedImage);

    renderPage();
    await screen.findByText('No images uploaded yet.');

    const file = new File([new Uint8Array([1, 2, 3])], 'banner.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Select File'), file);

    const fileNameInput = screen.getByLabelText('File Name');
    expect(fileNameInput).toHaveValue('banner.png');
    await user.clear(fileNameInput);
    await user.type(fileNameInput, 'Team Banner');

    await user.click(screen.getByRole('button', { name: 'Upload' }));

    expect(await screen.findByText(/Uploaded "Team Banner" successfully/i)).toBeVisible();
    expect(imageApi.uploadImage).toHaveBeenCalledWith({ file, fileName: 'Team Banner' });

    expect(await screen.findByText('Team Banner')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Team Banner' })).toHaveAttribute(
      'src',
      '/api/v1/images/1/content',
    );
    expect(screen.getByRole('link', { name: 'Open Team Banner' })).toHaveAttribute(
      'href',
      '/api/v1/images/1/content',
    );
    expect(screen.getByRole('link', { name: 'Download Team Banner' })).toHaveAttribute(
      'href',
      '/api/v1/images/1/download',
    );
  });

  it('rejects missing file and invalid file type before calling backend', async () => {
    const user = userEvent.setup();
    imageApi.listImages.mockResolvedValue([]);
    renderPage();
    await screen.findByText('No images uploaded yet.');

    await user.click(screen.getByRole('button', { name: 'Upload' }));
    expect(screen.getByText('Please select an image file to upload.')).toBeVisible();
    expect(imageApi.uploadImage).not.toHaveBeenCalled();

    const invalidFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByLabelText('Select File'), { target: { files: [invalidFile] } });
    await user.click(screen.getByRole('button', { name: 'Upload' }));
    expect(screen.getByText(/Unsupported file type/i)).toBeVisible();
    expect(imageApi.uploadImage).not.toHaveBeenCalled();
  });

  it('displays server error message when upload fails', async () => {
    const user = userEvent.setup();
    imageApi.listImages.mockResolvedValue([]);
    imageApi.uploadImage.mockRejectedValue({ message: 'Server rejected image upload.' });

    renderPage();
    await screen.findByText('No images uploaded yet.');

    const file = new File([new Uint8Array([1, 2, 3])], 'pic.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Select File'), file);
    await user.click(screen.getByRole('button', { name: 'Upload' }));

    await waitFor(() => {
      expect(screen.getByText('Server rejected image upload.')).toBeVisible();
    });
  });

  it('displays stored images with thumbnail link and download link', async () => {
    imageApi.listImages.mockResolvedValue([
      {
        id: 10,
        fileName: 'Logo.png',
        originalFilename: 'logo.png',
        contentType: 'image/png',
        fileSize: 512,
        url: '/api/v1/images/10/content',
        downloadUrl: '/api/v1/images/10/download',
      },
    ]);

    renderPage();

    expect(await screen.findByText('Logo.png')).toBeVisible();
    expect(screen.getByText('512 B')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Open Logo.png' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Download Logo.png' })).toHaveAttribute('download');
  });
});

