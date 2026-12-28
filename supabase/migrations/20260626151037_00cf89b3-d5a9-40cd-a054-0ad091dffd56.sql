
CREATE POLICY "Public can read result files" ON storage.objects FOR SELECT USING (bucket_id = 'results');
CREATE POLICY "Admins can upload result files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'results' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update result files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'results' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete result files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'results' AND public.has_role(auth.uid(), 'admin'));
