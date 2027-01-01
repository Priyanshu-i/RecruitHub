/**
 * Seeds the Neon database with demo accounts, drives and applications.
 * Run with: npm run db:seed   (set FORCE_SEED=1 to reset existing data)
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

if (!process.env.DATABASE_URL) {
  const envFile = path.join(root, '.env.development.local')
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
      }
    }
  }
}

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Connect the Neon integration first.')
  process.exit(1)
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const key = crypto.scryptSync(password, salt, 64)
  return `${salt}:${key.toString('hex')}`
}

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString()

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })

async function main() {
  await client.connect()

  const { rows: existing } = await client.query('SELECT count(*)::int AS count FROM users')
  if (existing[0].count > 0 && process.env.FORCE_SEED !== '1') {
    console.log(`Database already has ${existing[0].count} users. Set FORCE_SEED=1 to reseed.`)
    return
  }

  await client.query('TRUNCATE users, student_profiles, recruiter_profiles, drives, applications RESTART IDENTITY')

  const insertUser = async (email, password, role, name) => {
    const { rows } = await client.query(
      'INSERT INTO users (email, password, role, name) VALUES ($1, $2, $3, $4) RETURNING id',
      [email, hashPassword(password), role, name]
    )
    return rows[0].id
  }

  const adminId = await insertUser('admin@college.edu', 'Admin@123', 'TPO_ADMIN', 'Prof. Rajesh Sharma')

  const recruiterPass = 'Recruiter@123'
  const googleId = await insertUser('google@recruiter.com', recruiterPass, 'RECRUITER', 'Sundar Kumar')
  const microsoftId = await insertUser('microsoft@recruiter.com', recruiterPass, 'RECRUITER', 'Satya Priya')
  const amazonId = await insertUser('amazon@recruiter.com', recruiterPass, 'RECRUITER', 'Andy Gupta')

  await client.query(
    `INSERT INTO recruiter_profiles (user_id, company_name, company_website, industry, designation)
     VALUES ($1, 'Google', 'https://careers.google.com', 'Information Technology', 'Lead University Recruiter'),
            ($2, 'Microsoft', 'https://careers.microsoft.com', 'Cloud & Enterprise', 'Senior Talent Partner'),
            ($3, 'Amazon', 'https://amazon.jobs', 'E-Commerce & AWS', 'Campus Relations Lead')`,
    [googleId, microsoftId, amazonId]
  )

  const studentPass = 'Student@123'
  const aliceId = await insertUser('alice@student.edu', studentPass, 'STUDENT', 'Alice Chen')
  const bobId = await insertUser('bob@student.edu', studentPass, 'STUDENT', 'Bob Smith')
  const charlieId = await insertUser('charlie@student.edu', studentPass, 'STUDENT', 'Charlie Dave')

  await client.query(
    `INSERT INTO student_profiles (user_id, roll_number, branch, cgpa, graduation_year, resume_url, skills, phone)
     VALUES ($1, 'CS21B001', 'Computer Science and Engineering', 9.1, 2027, 'https://github.com/alice-chen/resume', 'React, Node.js, TypeScript, Distributed Systems, Python', '+91 98765 43210'),
            ($2, 'IT21B045', 'Information Technology', 7.8, 2027, 'https://github.com/bob-smith/resume', 'Java, Spring Boot, MySQL, Docker, React', '+91 98765 43211'),
            ($3, 'EC21B088', 'Electronics and Communication', 6.8, 2027, 'https://github.com/charlie-dave/resume', 'C++, Embedded Systems, IoT, Linux, Python', '+91 98765 43212')`,
    [aliceId, bobId, charlieId]
  )

  const insertDrive = async (recruiterId, company, title, description, ctc, minCgpa, branches, location, deadline, status) => {
    const { rows } = await client.query(
      `INSERT INTO drives (recruiter_id, company_name, title, description, ctc_lpa, min_cgpa, eligible_branches, job_location, deadline, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [recruiterId, company, title, description, ctc, minCgpa, branches, location, deadline, status]
    )
    return rows[0].id
  }

  const googleSdeId = await insertDrive(
    googleId,
    'Google',
    'Software Development Engineer - I',
    'Join the Google engineering team to build scalable services used by billions of people. You will design, implement and ship core features alongside senior mentors, with a strong focus on algorithms, data structures and distributed systems.',
    24.0,
    8.5,
    'CSE,IT',
    'Bengaluru, Karnataka (Hybrid)',
    daysFromNow(21),
    'OPEN'
  )

  const microsoftCloudId = await insertDrive(
    microsoftId,
    'Microsoft',
    'Cloud & DevOps Engineer',
    'Architect, develop and maintain Azure cloud infrastructure and automated CI/CD pipelines. Experience with Linux, cloud services and container orchestration is preferred. You will work with a global reliability team.',
    16.5,
    7.5,
    'CSE,IT,ECE',
    'Hyderabad, Telangana',
    daysFromNow(14),
    'OPEN'
  )

  const amazonFullStackId = await insertDrive(
    amazonId,
    'Amazon',
    'Full Stack Software Engineer',
    'Work on cutting-edge e-commerce platforms and cloud services. Strong proficiency in JavaScript or TypeScript, React, modern backend frameworks and relational databases is expected. You will own features end to end.',
    19.0,
    7.0,
    'CSE,IT,ECE',
    'Bengaluru, Karnataka',
    daysFromNow(10),
    'OPEN'
  )

  const amazonDataId = await insertDrive(
    amazonId,
    'Amazon',
    'Data Engineer - Analytics',
    'Build resilient data pipelines and reporting datasets that power campus hiring analytics. You will model data in SQL, orchestrate ETL jobs and partner closely with business analysts and product teams.',
    14.0,
    6.5,
    'ALL',
    'Chennai, Tamil Nadu (Hybrid)',
    daysFromNow(7),
    'OPEN'
  )

  const googleSreId = await insertDrive(
    googleId,
    'Google',
    'Site Reliability Engineer',
    'Keep Google-scale services fast and reliable through automation, monitoring and capacity planning. This drive has already closed for the current cycle and is kept here for interview reference.',
    22.0,
    8.0,
    'CSE,IT',
    'Hyderabad, Telangana',
    daysFromNow(-5),
    'CLOSED'
  )

  await client.query(
    `INSERT INTO applications (drive_id, student_id, status, applied_at, updated_at, recruiter_feedback)
     VALUES ($1, $2, 'INTERVIEW', now() - interval '6 days', now() - interval '2 days', 'Cleared online assessment. Technical round 1 scheduled for this week.'),
            ($3, $2, 'OFFERED', now() - interval '9 days', now() - interval '1 day', 'Exceptional performance across all three rounds. Offer letter extended at 24 LPA.'),
            ($4, $2, 'INTERVIEW', now() - interval '4 days', now() - interval '1 day', 'Resume shortlisted, system design discussion in progress.'),
            ($4, $5, 'SHORTLISTED', now() - interval '3 days', now() - interval '1 day', 'Selected for the technical assessment round.'),
            ($6, $5, 'OFFERED', now() - interval '8 days', now() - interval '2 days', 'Strong SQL and data modelling skills. Offer rolled out at 14 LPA.'),
            ($7, $5, 'APPLIED', now() - interval '1 day', now() - interval '1 day', 'Application is under initial screening.'),
            ($4, $8, 'APPLIED', now() - interval '2 days', now() - interval '2 days', 'Application submitted successfully.'),
            ($6, $8, 'INTERVIEW', now() - interval '5 days', now() - interval '2 days', 'Cleared screening, interview slot confirmed.'),
            ($9, $8, 'REJECTED', now() - interval '12 days', now() - interval '7 days', 'Not moving forward: CGPA is below the 8.0 cutoff for this cycle.')`,
    [
      googleSdeId,
      aliceId,
      amazonFullStackId,
      microsoftCloudId,
      bobId,
      amazonDataId,
      amazonFullStackId,
      charlieId,
      googleSreId,
    ]
  )

  console.log('Seeded RecruitHub demo data:')
  console.log('  Student:   alice@student.edu / Student@123 (also bob@, charlie@)')
  console.log('  Recruiter: google@recruiter.com / Recruiter@123 (also microsoft@, amazon@)')
  console.log('  TPO admin: admin@college.edu / Admin@123')
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(() => client.end())
