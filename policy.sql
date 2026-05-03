CREATE POLICY "Enable insert for all users" 
ON public.student_records 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" 
ON public.student_records 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users" 
ON public.student_records 
FOR UPDATE 
TO authenticated 
USING (true);


CREATE OR REPLACE FUNCTION public.get_system_usage()
RETURNS TABLE (
    db_size_bytes BIGINT,
    storage_size_bytes BIGINT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        pg_database_size(current_database())::BIGINT as db_size_bytes,
        COALESCE(SUM((metadata->>'size')::BIGINT), 0)::BIGINT as storage_size_bytes
    FROM storage.objects;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_system_usage() TO anon;
GRANT EXECUTE ON FUNCTION public.get_system_usage() TO authenticated;

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own activity logs"
ON activity_logs
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own activity logs"
ON activity_logs
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);


CREATE POLICY "Allow authenticated delete" 
ON public.student_records 
FOR DELETE 
TO authenticated 
USING (true);

CREATE POLICY "Enable insert for archiving" 
ON public.archived_student_records 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable select for archive view" 
ON public.archived_student_records 
FOR SELECT 
USING (true);

CREATE POLICY "Enable delete for restoration" 
ON public.archived_student_records 
FOR DELETE 
USING (true);

CREATE POLICY "Allow authenticated inserts" ON "public"."inventory"
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated read" ON "public"."inventory"
FOR SELECT
TO authenticated
USING (true);

-- Allow authenticated users to upload files to a specific bucket
CREATE POLICY "Allow authenticated uploads" ON "storage"."objects"
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'inventory-images');

-- Allow authenticated users to read the images
CREATE POLICY "Allow public read access" ON "storage"."objects"
FOR SELECT
TO authenticated
USING (bucket_id = 'inventory-images');