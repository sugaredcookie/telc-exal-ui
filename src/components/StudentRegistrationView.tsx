import React, { useState } from 'react';

interface Props {
  data: any;
}

/* ----------------------------------
   Recursive Renderer (optional)
----------------------------------- */
const RenderValue: React.FC<{ value: any; depth?: number }> = ({
  value,
  depth = 0,
}) => {
  const indent = { paddingLeft: depth * 12 } as React.CSSProperties;

  if (value === null || value === undefined)
    return <span className="text-gray-400">—</span>;

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return <span className="text-sm text-gray-800">{String(value)}</span>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-gray-500">[]</span>;
    return (
      <div style={indent}>
        <ul className="list-disc ml-5">
          {value.map((it, i) => (
            <li key={i}>
              <RenderValue value={it} depth={depth + 1} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 0)
      return <span className="text-gray-500">{'{}'}</span>;

    return (
      <div style={indent} className="space-y-2">
        {entries.map(([k, v]) => (
          <div key={k}>
            <div className="text-xs text-gray-500">{k}</div>
            <RenderValue value={v} depth={depth + 1} />
          </div>
        ))}
      </div>
    );
  }

  return <span>{String(value)}</span>;
};

/* ----------------------------------
   Helpers
----------------------------------- */
const extractRegistrations = (data: any): any[] => {
  if (Array.isArray(data)) return data;
  if (!data) return [];
  return [data];
};

const getByPath = (obj: any, path: string) =>
  path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);

const mapRegField = (reg: any, paths: string[]) =>
  paths
    .map(p => getByPath(reg, p))
    .find(v => v !== undefined && v !== null);

/* ----------------------------------
   Registration Card
----------------------------------- */
const RegistrationCard: React.FC<{ reg: any }> = ({ reg }) => {
  const level = mapRegField(reg, [
    'scheduledExam.examLevel.levelName',
  ]);

  const examDate = mapRegField(reg, ['scheduledExam.examDate']);
  const examTime = mapRegField(reg, ['scheduledExam.examTimeWritten']);
  const status = mapRegField(reg, ['registrationStatus']);
  const fee = mapRegField(reg, [
    'scheduledExam.examLevel.spliteAmount',
  ]);
  const examType = reg.examType;
  const studentRegNumber = reg.studentRegNumber;

  return (
    <div className="p-4 bg-white border rounded-md shadow-sm space-y-4">

      {/* Top Row */}
      <div className="grid grid-cols-3 gap-4 items-start">

        <div>
          <div className="text-sm text-gray-500">Registration No</div>
          <div className="text-lg">{studentRegNumber}</div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Level</div>
          <div className="text-lg font-semibold">{level}</div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Exam Date</div>
          <div className="text-sm">

            {examDate
              ? new Date(examDate).toLocaleDateString("en-GB")
              : "—"}{" "}
            at {examTime}
          </div>

        </div>

      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-3 gap-4 items-start text-sm">
        <div>
          <div className="text-xs text-gray-500">Payment Status</div>
          <div
            className={`font-semibold
    ${status === "Pending" ? "text-yellow-500" : ""}
    ${status === "Completed" ? "text-green-600" : ""}
  `}
          >
            {status}
          </div>

        </div>

        <div>
          <div className="text-xs text-gray-500">Fee</div>
          <div>₹{fee}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">Exam Type</div>
          <div className="capitalize">{examType}</div>
        </div>
      </div>

    </div>

  );
};

/* ----------------------------------
   Main Component
----------------------------------- */
const StudentRegistrationView: React.FC<Props> = ({ data }) => {
  const [showRaw, setShowRaw] = useState(false);

  const registrations = extractRegistrations(data);
  if (registrations.length === 0) return null;

  const student = registrations[0];

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      {/* Header */}
      <div className="flex justify-between">
        <div>
          <h3 className="text-xl font-bold">
            {student.studentRegNumber}
          </h3>
          {/* <div className="text-sm text-gray-500">
            Student ID: {student.studentID}
          </div> */}
        </div>

        {/* <button
          onClick={() => setShowRaw(v => !v)}
          className="text-sm text-blue-600 underline"
        >
          {showRaw ? 'Hide raw data' : 'Show raw data'}
        </button> */}
      </div>

      {/* Registrations */}
      <div className="mt-6">
        <h4 className="text-sm font-semibold mb-3">
          Exam Registrations
        </h4>

        <div className="space-y-3">
          {registrations.map((reg, i) => (
            <RegistrationCard key={i} reg={reg} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentRegistrationView;
